/** Saves files to the GitHub repository through the GitHub REST API (Git Data endpoints), in one commit. */
// VITE_TEST_GITHUB_API exists only for automated tests; it is never set for the real build.
const API: string = import.meta.env.VITE_TEST_GITHUB_API ?? 'https://api.github.com';

export class GithubError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

export interface GithubCtx {
  token: string;
  /** "owner/repository" */
  repo: string;
  branch: string;
}

function describe(status: number, apiMessage: string | undefined, ctx: GithubCtx): GithubError {
  const m = apiMessage ?? '';
  if (status === 401) return new GithubError('GitHub rejected the token. It may be wrong or expired. Create a new one and sign in again.', status);
  if (status === 403 && /rate limit/i.test(m)) return new GithubError('GitHub is limiting requests right now. Wait a few minutes and try again.', status);
  if (status === 403) return new GithubError('The GitHub token does not have permission to change this repository. It needs Contents: Read and write.', status);
  if (status === 404)
    return new GithubError(`Cannot find the repository ${ctx.repo}, or the token cannot see it. Check the repo line in public/admin/cms/config.yml and the token's repository access.`, status);
  if (status === 422) return new GithubError(`GitHub refused the change: ${m || 'unprocessable request'}`, status);
  return new GithubError(`GitHub returned an error (${status}). ${m}`.trim(), status);
}

async function gh<T>(ctx: GithubCtx, path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API + path, {
      method: init?.method ?? 'GET',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${ctx.token}`,
        Accept: 'application/vnd.github+json',
        ...(init?.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new GithubError('Could not reach GitHub. Check your internet connection.');
  }
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) throw describe(res.status, (data as { message?: string } | null)?.message, ctx);
  return data as T;
}

/** Reads "repo:" and "branch:" from the editor's config file, so the repository name lives in one place only. */
export async function loadRepoSettings(): Promise<{ repo: string; branch: string }> {
  let text: string;
  try {
    const res = await fetch('/admin/cms/config.yml', { cache: 'no-store' });
    if (!res.ok) throw new Error(String(res.status));
    text = await res.text();
  } catch {
    throw new GithubError('Could not read /admin/cms/config.yml, which holds the repository name.');
  }
  // A web host that cannot find the file may answer with the website's own page instead.
  if (/^\s*<(!doctype|html)/i.test(text))
    throw new GithubError('The website did not return /admin/cms/config.yml (it returned a web page instead). Check that public/admin/cms/config.yml is in the repository and that the latest deployment finished.');

  // Tolerate quotes, a full GitHub address, a trailing ".git" or "/" and a trailing comment.
  const clean = (v: string | undefined): string =>
    (v ?? '')
      .replace(/\s+#.*$/, '')
      .trim()
      .replace(/^["']|["']$/g, '')
      .replace(/^https?:\/\/github\.com\//i, '')
      .replace(/\.git$/i, '')
      .replace(/\/+$/, '');
  const repo = clean(text.match(/^[ \t]*repo:[ \t]*(.+)$/m)?.[1]);
  const branch = clean(text.match(/^[ \t]*branch:[ \t]*(.+)$/m)?.[1]) || 'main';

  if (!repo || /YOUR-GITHUB|YOUR-REPOSITORY/i.test(repo))
    throw new GithubError('The repository name is not set yet in the file the website is serving. Open public/admin/cms/config.yml, replace YOUR-GITHUB-USERNAME/YOUR-REPOSITORY on the repo line, push the change and wait for the deployment to finish.');
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo))
    throw new GithubError(`The repo line reads "${repo}", which is not in the form owner/repository (for example tss-shubham/Anuranan). Fix the repo line in public/admin/cms/config.yml.`);
  return { repo, branch };
}

/**
 * Confirms the token can see the repository AND write to it, before any long upload starts.
 * The write check creates one tiny unreferenced object, which GitHub removes by itself later.
 */
export async function checkAccess(ctx: GithubCtx): Promise<void> {
  const info = await gh<{ permissions?: { push?: boolean } }>(ctx, `/repos/${ctx.repo}`);
  if (info.permissions && info.permissions.push === false)
    throw new GithubError(`This GitHub account does not have write access to ${ctx.repo}. Ask an administrator to add it under Settings → Collaborators.`, 403);
  await gh(ctx, `/repos/${ctx.repo}/git/blobs`, { method: 'POST', body: { content: 'anuranan access check', encoding: 'utf-8' } });
}

/** Returns the parsed JSON file at a path, or null when it does not exist. */
export async function readJsonFile(ctx: GithubCtx, path: string): Promise<Record<string, unknown> | null> {
  try {
    const f = await gh<{ content: string; encoding: string }>(
      ctx,
      `/repos/${ctx.repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(ctx.branch)}`,
    );
    const bytes = Uint8Array.from(atob(f.content.replace(/\s/g, '')), (c) => c.charCodeAt(0));
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch (e) {
    if (e instanceof GithubError && e.status === 404) return null;
    if (e instanceof SyntaxError) return {};
    throw e;
  }
}

export interface CommitFile {
  path: string;
  content: string | Uint8Array;
}

function toBase64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** Adds or replaces files in a single commit on the branch. Returns the commit address. */
export async function commitFiles(ctx: GithubCtx, files: CommitFile[], message: string): Promise<{ sha: string; url: string }> {
  const r = `/repos/${ctx.repo}`;
  let lastError: unknown;
  // If someone else saved at the same moment the branch moves; start again from the new tip (up to 3 tries).
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = await gh<{ object: { sha: string } }>(ctx, `${r}/git/ref/heads/${encodeURIComponent(ctx.branch)}`);
    const parent = ref.object.sha;
    const commit = await gh<{ tree: { sha: string } }>(ctx, `${r}/git/commits/${parent}`);

    const entries: { path: string; mode: string; type: string; sha: string }[] = [];
    for (const f of files) {
      const blob = await gh<{ sha: string }>(ctx, `${r}/git/blobs`, {
        method: 'POST',
        body: typeof f.content === 'string'
          ? { content: f.content, encoding: 'utf-8' }
          : { content: toBase64(f.content), encoding: 'base64' },
      });
      entries.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
    }

    const tree = await gh<{ sha: string }>(ctx, `${r}/git/trees`, { method: 'POST', body: { base_tree: commit.tree.sha, tree: entries } });
    const created = await gh<{ sha: string }>(ctx, `${r}/git/commits`, { method: 'POST', body: { message, tree: tree.sha, parents: [parent] } });
    try {
      await gh(ctx, `${r}/git/refs/heads/${encodeURIComponent(ctx.branch)}`, { method: 'PATCH', body: { sha: created.sha, force: false } });
      return { sha: created.sha, url: `https://github.com/${ctx.repo}/commit/${created.sha}` };
    } catch (e) {
      lastError = e;
      if (!(e instanceof GithubError && e.status === 422)) throw e;
    }
  }
  throw lastError instanceof Error ? lastError : new GithubError('Could not save to GitHub.');
}
