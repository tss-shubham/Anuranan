export interface Edition {
  /** Taken from the content file name, e.g. "vol-6-iss-1". It is also the edition's web address. */
  id: string;
  volume: number;
  issue: number;
  month: string;
  year: number;
  /** Cover image, normally inside /public/covers */
  coverImage: string;
  /** The archive.org item identifier: archive.org/details/<archiveId> */
  archiveId: string;
  /**
   * Optional. Set it when one archive.org item holds several PDFs: the exact file name inside the item.
   * It selects which PDF the reader opens and which one Download gets. Leave it out when the item has one PDF.
   */
  pdfFile?: string;
  pageCount: number;
  theme?: string;
  summary: string;
}

export const pad2 = (n: number) => String(n).padStart(2, '0');

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** Accept a bare identifier, or a pasted archive.org link, and return just the identifier. */
const cleanArchiveId = (v: unknown) => {
  const s = text(v);
  const m = s.match(/archive\.org\/(?:details|embed|download)\/([^/?#\s]+)/i);
  return m ? decodeURIComponent(m[1]) : s;
};

/**
 * Turns one content file (src/content/editions/<id>.json) into an Edition.
 * Anything invalid is skipped with a console warning, so one bad entry can never break the whole site.
 */
function parseEdition(path: string, raw: unknown): Edition | null {
  if (raw === null) return null; // already reported by parseJson
  const id = path.split('/').pop()?.replace(/\.json$/i, '') ?? '';
  if (!/^[\w-]+$/.test(id) || typeof raw !== 'object') {
    console.warn(`[Anuranan] Skipped content file "${path}": unreadable file name or contents.`);
    return null;
  }
  const r = raw as Record<string, unknown>;
  const volume = Number(r.volume);
  const issue = Number(r.issue);
  const year = Number(r.year);
  const month = MONTH_NAMES.find((m) => m.toLowerCase() === text(r.month).toLowerCase());
  const archiveId = cleanArchiveId(r.archiveId);

  if (!Number.isInteger(volume) || volume < 1 || !Number.isInteger(issue) || issue < 1 || !Number.isInteger(year) || !month || !archiveId) {
    console.warn(`[Anuranan] Skipped edition "${id}": volume, issue, month, year and archive.org ID are all required.`);
    return null;
  }

  const cover = text(r.cover);
  const pageCount = Number(r.pageCount);
  return {
    id,
    volume,
    issue,
    month,
    year,
    coverImage: cover
      ? cover.startsWith('/') || /^https?:\/\//i.test(cover) ? cover : `/${cover}`
      : `/covers/volume-${volume}-issue-${pad2(issue)}-cover.png`,
    archiveId,
    pdfFile: text(r.pdfFile) || undefined,
    pageCount: Number.isFinite(pageCount) && pageCount > 0 ? Math.round(pageCount) : 0,
    theme: text(r.theme) || undefined,
    summary: text(r.summary),
  };
}

const MONTH_INDEX: Record<string, number> = Object.fromEntries(MONTH_NAMES.map((m, i) => [m, i + 1]));

/** Oldest first: year, then month, then volume, then issue. */
const compareOldestFirst = (a: Edition, b: Edition) =>
  a.year - b.year ||
  (MONTH_INDEX[a.month] ?? 0) - (MONTH_INDEX[b.month] ?? 0) ||
  a.volume - b.volume ||
  a.issue - b.issue;

/**
 * The editions come from src/content/editions/*.json, one file per edition.
 * Editors add and change them from the /admin page; nobody needs to edit code.
 */
const contentFiles = import.meta.glob('../content/editions/*.json', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

/** Read as text, then parse here, so a file with a typo is skipped instead of failing the whole build. */
function parseJson(path: string, text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    console.warn(`[Anuranan] Skipped content file "${path}": it is not valid JSON.`);
    return null;
  }
}

/** All editions, oldest first. Used for previous/next navigation. */
export const EDITIONS_OLDEST_FIRST: Edition[] = Object.entries(contentFiles)
  .map(([path, text]) => parseEdition(path, parseJson(path, text)))
  .filter((e): e is Edition => e !== null)
  .sort(compareOldestFirst);

/** Undefined only when there are no editions yet. */
export const LATEST_EDITION: Edition | undefined = EDITIONS_OLDEST_FIRST[EDITIONS_OLDEST_FIRST.length - 1];

export type SortOrder = 'newest' | 'oldest';

export const sortEditions = (list: Edition[], order: SortOrder): Edition[] =>
  [...list].sort((a, b) => (order === 'oldest' ? compareOldestFirst(a, b) : compareOldestFirst(b, a)));

export const findEdition = (id: string) => EDITIONS_OLDEST_FIRST.find((e) => e.id === id);

export const editionTitle = (e: Edition) => `Volume ${e.volume} · Issue ${pad2(e.issue)}`;
export const editionShortTitle = (e: Edition) => `Vol ${e.volume} · Issue ${pad2(e.issue)}`;

/** Search: every word typed must match. Understands "vol 5", "issue 2", "june 2025", themes. */
export function matchesQuery(e: Edition, query: string): boolean {
  let rest = query.toLowerCase().trim();
  if (!rest) return true;

  // "vol 5", "volume5", "v5" must match the volume number only
  // "issue 2", "iss 02" must match the issue number only
  const volMatch = rest.match(/\b(?:volume|vol|v)\.?\s*(\d+)\b/);
  if (volMatch) {
    if (Number(volMatch[1]) !== e.volume) return false;
    rest = rest.replace(volMatch[0], ' ');
  }
  const issueMatch = rest.match(/\b(?:issue|iss)\.?\s*(\d+)\b/);
  if (issueMatch) {
    if (Number(issueMatch[1]) !== e.issue) return false;
    rest = rest.replace(issueMatch[0], ' ');
  }

  // Remaining words: month names, years, theme words. A bare number matches the volume, issue or year.
  const haystack = `${e.month} ${e.year} ${e.theme ?? ''}`.toLowerCase();
  return rest
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => {
      if (/^\d+$/.test(w)) {
        const n = Number(w);
        return w.length === 4 ? e.year === n : n === e.volume || n === e.issue;
      }
      return haystack.includes(w);
    });
}

export const archiveDetailsUrl = (e: Edition) => `https://archive.org/details/${e.archiveId}`;
export const archiveEmbedUrl = (e: Edition) =>
  e.pdfFile
    ? `https://archive.org/embed/${e.archiveId}/${encodeURIComponent(e.pdfFile)}`
    : `https://archive.org/embed/${e.archiveId}`;
export const archiveDownloadUrl = (e: Edition) =>
  e.pdfFile
    ? `https://archive.org/download/${e.archiveId}/${encodeURIComponent(e.pdfFile)}`
    : `https://archive.org/download/${e.archiveId}`;

export const CAMPUS_SLIDES = [
  { id: 1, image: '/campus-1.jpg', alt: 'The Neotia University campus and landmark sculpture' },
  { id: 2, image: '/campus-2.jpg', alt: 'The Neotia University grand entrance' },
  { id: 3, image: '/campus-3.jpg', alt: 'School of Science and Technology academic block' },
];
