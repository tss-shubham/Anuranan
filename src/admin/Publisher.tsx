import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent, type ReactNode } from 'react';
import {
  CircleCheck, Clock, ExternalLink, FileText, ImagePlus, Info, KeyRound, Library, Loader2, LogOut, PencilLine, TriangleAlert, Upload, X,
} from 'lucide-react';
import { SITE } from '../data/siteConfig';
import { AdminHeader, AdminStage } from './AdminShell';
import { EDITIONS_OLDEST_FIRST, LATEST_EDITION, findEdition } from '../data/magazineData';
import { MONTHS, formatBytes, formatDuration, isValidArchiveId, namesFor, suggestNext } from './lib/naming';
import { imageToJpeg, looksLikePdf, readPdf, type PdfReadResult } from './lib/pdfTools';
import { UploadError, checkArchiveId, uploadToArchive } from './lib/archive';
import {
  GithubError, checkAccess, commitFiles, loadRepoSettings, readJsonFile, type CommitFile, type GithubCtx,
} from './lib/github';
import { clearCredentials, loadCredentials, saveCredentials, type Credentials } from './lib/session';

/* ---------------------------------------------------------------- small helpers */

const inputCls =
  'h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-[#04101C] placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none focus:ring-[3px] focus:ring-[#0F766E]/15 disabled:bg-slate-50 disabled:text-slate-500';
/** The white card used on the dark stage: a crisp border and a deep soft shadow. */
const editorialCard = 'rounded-xl border border-[#DCE5E8] bg-white shadow-[0_24px_60px_-28px_rgba(0,0,0,0.78)]';
const btnPrimary =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0D645D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60';
const btnSecondary =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-mint-deep bg-white px-4 text-sm font-semibold text-navy transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-50';

function Card({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className={`${editorialCard} p-5 sm:p-7`} aria-label={title}>
      <h2 className="mb-4 flex items-center gap-3 text-lg font-bold tracking-tight text-[#04101C]">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F766E] text-sm font-bold text-white" aria-hidden="true">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({ label, hint, htmlFor, children }: { label: string; hint?: string; htmlFor: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-navy">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-muted">{hint}</p>}
    </div>
  );
}

function Alert({ tone, children }: { tone: 'error' | 'warn' | 'ok' | 'info'; children: ReactNode }) {
  const styles = {
    error: 'border-red-200 bg-red-50 text-red-900',
    warn: 'border-amber-200 bg-amber-50 text-amber-900',
    ok: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    info: 'border-mint-deep bg-mint text-navy',
  }[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`flex gap-3 rounded-xl border p-4 text-sm leading-relaxed ${styles}`}>
      {tone === 'ok' ? <CircleCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" /> : tone === 'info' ? <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" /> : <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Signed out automatically after this long without any activity on the page (uploads in progress do not count as idle). */
const IDLE_LIMIT_S = 25 * 60;
const IDLE_WARN_S = 60;
const fmtClock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** Something the editor must fix or confirm before publishing; nothing has been changed yet. */
class Blocked extends Error {}

type Phase = 'idle' | 'running' | 'error' | 'done';
type StepKey = 'check' | 'upload' | 'save';
type StepState = 'idle' | 'active' | 'done' | 'error';
type CoverMode = 'pdf' | 'custom' | 'keep';

interface Snapshot {
  file: File;
  volume: number;
  issue: number;
  month: string;
  year: number;
  names: ReturnType<typeof namesFor>;
  archiveId: string;
  pageCount: number;
  theme: string;
  summary: string;
  coverBytes: Uint8Array | null;
  replace: boolean;
  reuseItem: boolean;
}

/** Everything that has already succeeded, so Retry never repeats finished work (above all, the upload). */
interface Job {
  snap: Snapshot;
  ctx: GithubCtx;
  checkDone: boolean;
  existingJson: Record<string, unknown> | null;
  idUnknown: boolean;
  uploadDone: boolean;
  commit: { sha: string; url: string } | null;
}

const FRESH_STEPS: Record<StepKey, StepState> = { check: 'idle', upload: 'idle', save: 'idle' };
const BIG_FILE = 500 * 1024 * 1024;

/* ---------------------------------------------------------------- the page */

export default function Publisher() {
  /* sign-in */
  const [booting, setBooting] = useState(true);
  const [creds, setCreds] = useState<Credentials | null>(null);
  const [repoInfo, setRepoInfo] = useState<{ repo: string; branch: string } | null>(null);
  const [signInError, setSignInError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [tokenIn, setTokenIn] = useState('');
  const [accessIn, setAccessIn] = useState('');
  const [secretIn, setSecretIn] = useState('');
  const [reveal, setReveal] = useState({ token: false, access: false, secret: false });
  const [idleLeft, setIdleLeft] = useState(IDLE_LIMIT_S);
  const lastActive = useRef(Date.now());

  /* PDF + cover */
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [pdfResult, setPdfResult] = useState<PdfReadResult | null>(null);
  const [customCover, setCustomCover] = useState<Blob | null>(null);
  const [coverMode, setCoverMode] = useState<CoverMode>('pdf');
  const [coverError, setCoverError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const readToken = useRef(0);

  /* details */
  const suggestion = useMemo(() => suggestNext(LATEST_EDITION), []);
  const [volume, setVolume] = useState(String(suggestion.volume));
  const [issue, setIssue] = useState(String(suggestion.issue));
  const [month, setMonth] = useState<string>(suggestion.month);
  const [year, setYear] = useState(String(suggestion.year));
  const [theme, setTheme] = useState('');
  const [summary, setSummary] = useState('');
  const [pageCountIn, setPageCountIn] = useState('');
  const [archiveIdIn, setArchiveIdIn] = useState('');
  const [archiveIdTouched, setArchiveIdTouched] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [replace, setReplace] = useState(false);
  const [repoHasEdition, setRepoHasEdition] = useState(false);
  const [reuseItem, setReuseItem] = useState(false);
  const [itemTaken, setItemTaken] = useState(false);

  /* publishing */
  const [phase, setPhase] = useState<Phase>('idle');
  const [steps, setSteps] = useState<Record<StepKey, StepState>>(FRESH_STEPS);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<{ step: StepKey; message: string } | null>(null);
  const [progress, setProgress] = useState({ loaded: 0, total: 0, speed: 0 });
  const jobRef = useRef<Job | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const samples = useRef<{ t: number; b: number }[]>([]);
  const lastPaint = useRef(0);
  const publishCard = useRef<HTMLDivElement>(null);

  /* ------------------------------------------------ derived values */
  const vol = Number(volume);
  const iss = Number(issue);
  const yr = Number(year);
  const detailsOk = Number.isInteger(vol) && vol >= 1 && Number.isInteger(iss) && iss >= 1 && Number.isInteger(yr) && yr >= 2000 && yr <= 2100 && MONTHS.includes(month as (typeof MONTHS)[number]);
  const names = useMemo(() => namesFor(vol || 0, iss || 0, month, yr || 0), [vol, iss, month, yr]);
  const existing = detailsOk ? findEdition(names.editionId) : undefined;
  const replaceNeeded = !!existing || repoHasEdition;
  const archiveId = archiveIdTouched ? archiveIdIn.trim() : names.archiveId;
  const pageCount = Number(pageCountIn);
  const locked = phase === 'running' || phase === 'error' || phase === 'done';

  const coverBlob: Blob | null = coverMode === 'custom' ? customCover : coverMode === 'pdf' ? pdfResult?.cover ?? null : null;
  const coverUrl = useMemo(() => (coverBlob ? URL.createObjectURL(coverBlob) : null), [coverBlob]);
  useEffect(() => () => { if (coverUrl) URL.revokeObjectURL(coverUrl); }, [coverUrl]);

  const problems: string[] = [];
  if (!file) problems.push('Choose the PDF.');
  else if (reading) problems.push('Wait while the PDF is being read.');
  if (!detailsOk) problems.push('Fill in volume, issue, month and year.');
  if (file && !reading && !(Number.isInteger(pageCount) && pageCount >= 1)) problems.push('Enter the number of pages (under “More options”).');
  if (file && !reading && coverMode !== 'keep' && !coverBlob) problems.push('Choose a cover image.');
  if (!isValidArchiveId(archiveId)) problems.push('The archive.org item name may only use letters, digits, “.”, “_” and “-”.');
  if (replaceNeeded && !replace) problems.push('Tick “Replace the existing edition”, or change the volume and issue.');
  if (itemTaken && !reuseItem) problems.push('Tick “Use the existing archive.org item”, or choose another item name.');

  /* ------------------------------------------------ start up */
  useEffect(() => {
    document.title = 'Anuranan Publisher';
    const saved = loadCredentials();
    if (!saved) {
      setBooting(false);
      return;
    }
    loadRepoSettings()
      .then((rs) => {
        setCreds(saved);
        setRepoInfo(rs);
      })
      .catch((e) => setSignInError(errText(e)))
      .finally(() => setBooting(false));
  }, []);

  // Automatic sign-out after a period without activity (mouse, keys, touch or scrolling).
  const signedIn = !!creds && !!repoInfo;
  const phaseRef = useRef<Phase>('idle');
  const signOutRef = useRef<(auto?: boolean) => void>(() => {});
  useEffect(() => {
    if (!signedIn) return;
    lastActive.current = Date.now();
    setIdleLeft(IDLE_LIMIT_S);
    const bump = () => { lastActive.current = Date.now(); };
    const events = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'];
    events.forEach((n) => window.addEventListener(n, bump, { passive: true, capture: true }));
    const tick = () => {
      if (phaseRef.current === 'running') lastActive.current = Date.now(); // never cut off a running upload
      const left = IDLE_LIMIT_S - Math.floor((Date.now() - lastActive.current) / 1000);
      if (left <= 0) signOutRef.current(true);
      else setIdleLeft(left);
    };
    const id = setInterval(tick, 1000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      events.forEach((n) => window.removeEventListener(n, bump, { capture: true }));
      document.removeEventListener('visibilitychange', tick);
      clearInterval(id);
    };
  }, [signedIn]);

  // Leaving this page (Back to website, another address, reload, closing the tab) ends the session. If the browser
  // restores the page from its back/forward cache, the screen is reset to the sign-in form as well.
  useEffect(() => {
    if (!signedIn) return;
    const wipe = () => clearCredentials();
    const restored = (e: PageTransitionEvent) => { if (e.persisted) signOutRef.current(false); };
    window.addEventListener('pagehide', wipe);
    window.addEventListener('pageshow', restored);
    return () => {
      window.removeEventListener('pagehide', wipe);
      window.removeEventListener('pageshow', restored);
    };
  }, [signedIn]);

  // Bring the progress into view when publishing starts, fails or finishes (it sits below the form).
  useEffect(() => {
    if (phase !== 'idle') publishCard.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [phase]);

  // Keep the page from being closed by accident while something is being published.
  useEffect(() => {
    if (phase !== 'running') return;
    const guard = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [phase]);

  // Prefill theme and summary when an existing edition is being replaced; undo that if the editor moves away.
  const autoFilled = useRef({ theme: '', summary: '' });
  useEffect(() => {
    const prev = autoFilled.current;
    if (existing) {
      const t = existing.theme ?? '';
      const s = existing.summary ?? '';
      setTheme((cur) => (cur === '' || cur === prev.theme ? t : cur));
      setSummary((cur) => (cur === '' || cur === prev.summary ? s : cur));
      autoFilled.current = { theme: t, summary: s };
    } else {
      setTheme((cur) => (cur === prev.theme ? '' : cur));
      setSummary((cur) => (cur === prev.summary ? '' : cur));
      autoFilled.current = { theme: '', summary: '' };
    }
  }, [existing]);

  // A changed edition number invalidates earlier "already exists" answers.
  useEffect(() => {
    setRepoHasEdition(false);
    setItemTaken(false);
    setReuseItem(false);
    setReplace(false);
    setNotice(null);
  }, [names.editionId, archiveId]);

  /* ------------------------------------------------ choosing files */
  const chooseFile = useCallback(async (f: File | undefined) => {
    if (!f) return;
    const mine = ++readToken.current;
    setFileError(null);
    setCoverError(null);
    setPdfResult(null);
    setCustomCover(null);
    setCoverMode('pdf');
    if (f.size === 0) return setFileError('That file is empty.');
    if (!(await looksLikePdf(f))) return setFileError('That does not look like a PDF file. Please choose the magazine PDF.');
    setFile(f);
    setReading(true);
    const result = await readPdf(f);
    if (mine !== readToken.current) return;
    setPdfResult(result);
    setPageCountIn(result.pageCount > 0 ? String(result.pageCount) : '');
    if (result.pageCount === 0) setAdvancedOpen(true);
    setReading(false);
  }, []);

  const chooseCover = async (f: File | undefined) => {
    if (!f) return;
    setCoverError(null);
    try {
      setCustomCover(await imageToJpeg(f));
      setCoverMode('custom');
    } catch (e) {
      setCoverError(errText(e));
    }
  };

  const clearFile = () => {
    readToken.current++;
    setFile(null);
    setPdfResult(null);
    setCustomCover(null);
    setCoverMode('pdf');
    setPageCountIn('');
    setReading(false);
    setFileError(null);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (!locked) void chooseFile(e.dataTransfer.files[0]);
  };

  /* ------------------------------------------------ sign in / out */
  const signIn = async (e: FormEvent) => {
    e.preventDefault();
    setSignInError(null);
    if (!tokenIn.trim() || !accessIn.trim() || !secretIn.trim()) {
      setSignInError('Please enter your GitHub token and both archive.org keys to sign in.');
      return;
    }
    setSigningIn(true);
    try {
      const rs = await loadRepoSettings();
      await checkAccess({ token: tokenIn.trim(), ...rs });
      const c = { token: tokenIn.trim(), accessKey: accessIn.trim(), secretKey: secretIn.trim() };
      saveCredentials(c);
      setCreds(c);
      setRepoInfo(rs);
      setTokenIn('');
      setAccessIn('');
      setSecretIn('');
      setReveal({ token: false, access: false, secret: false });
    } catch (err) {
      setSignInError(errText(err));
    } finally {
      setSigningIn(false);
    }
  };

  const signOut = (auto = false) => {
    clearCredentials();
    setCreds(null);
    setRepoInfo(null);
    resetPublishing();
    setSignInError(auto ? `You were signed out after ${IDLE_LIMIT_S / 60} minutes without activity. Sign in again to continue.` : null);
  };
  useEffect(() => { phaseRef.current = phase; signOutRef.current = signOut; });

  /* ------------------------------------------------ publishing */
  const resetPublishing = () => {
    abortRef.current?.abort();
    jobRef.current = null;
    setPhase('idle');
    setSteps(FRESH_STEPS);
    setError(null);
    setNotice(null);
    setProgress({ loaded: 0, total: 0, speed: 0 });
  };

  const publishAnother = () => {
    resetPublishing();
    clearFile();
    const next = suggestNext(findLatest());
    setVolume(String(next.volume));
    setIssue(String(next.issue));
    setMonth(next.month);
    setYear(String(next.year));
    setTheme('');
    setSummary('');
    setArchiveIdTouched(false);
    setArchiveIdIn('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setStep = (k: StepKey, v: StepState) => setSteps((s) => ({ ...s, [k]: v }));

  const publish = async () => {
    if (!creds || !repoInfo || !file) return;
    setError(null);
    setNotice(null);
    setPhase('running');
    let current: StepKey = 'check';
    try {
      if (!jobRef.current) {
        const coverBytes = coverBlob ? new Uint8Array(await coverBlob.arrayBuffer()) : null;
        jobRef.current = {
          snap: { file, volume: vol, issue: iss, month, year: yr, names, archiveId, pageCount, theme: theme.trim(), summary: summary.trim(), coverBytes, replace, reuseItem },
          ctx: { token: creds.token, repo: repoInfo.repo, branch: repoInfo.branch },
          checkDone: false, existingJson: null, idUnknown: false, uploadDone: false, commit: null,
        };
      }
      const job = jobRef.current;
      const s = job.snap;

      if (!job.checkDone) {
        current = 'check';
        setStep('check', 'active');
        await checkAccess(job.ctx);
        const onRepo = await readJsonFile(job.ctx, s.names.jsonPath);
        if (onRepo && !s.replace) {
          setRepoHasEdition(true);
          throw new Blocked(`${s.names.label} is already on the site. Tick “Replace the existing edition” to publish over it, or change the volume and issue.`);
        }
        const idState = await checkArchiveId(s.archiveId);
        const sameItem = !!onRepo && onRepo.archiveId === s.archiveId;
        if (idState === 'taken' && !s.reuseItem && !sameItem) {
          setItemTaken(true);
          throw new Blocked(`An item named “${s.archiveId}” already exists on archive.org. If it is yours from an earlier try, tick “Use the existing archive.org item”. Otherwise choose another name under “More options”.`);
        }
        job.existingJson = onRepo;
        job.idUnknown = idState === 'unknown';
        job.checkDone = true;
        setStep('check', 'done');
      }

      if (!job.uploadDone) {
        current = 'upload';
        setStep('upload', 'active');
        samples.current = [];
        setProgress({ loaded: 0, total: s.file.size, speed: 0 });
        const ctrl = new AbortController();
        abortRef.current = ctrl;
        await uploadToArchive({
          file: s.file,
          identifier: s.archiveId,
          filename: s.names.pdfName,
          title: s.names.archiveTitle,
          accessKey: creds.accessKey,
          secretKey: creds.secretKey,
          signal: ctrl.signal,
          onProgress: (loaded, total) => {
            const now = performance.now();
            samples.current.push({ t: now, b: loaded });
            while (samples.current.length > 2 && now - samples.current[0].t > 6000) samples.current.shift();
            if (now - lastPaint.current < 150 && loaded < total) return;
            lastPaint.current = now;
            const first = samples.current[0];
            const dt = (now - first.t) / 1000;
            setProgress({ loaded, total, speed: dt > 0.5 ? (loaded - first.b) / dt : 0 });
          },
        });
        abortRef.current = null;
        job.uploadDone = true;
        setStep('upload', 'done');
      }

      if (!job.commit) {
        current = 'save';
        setStep('save', 'active');
        const old = job.existingJson ?? {};
        const keptCover = typeof old.cover === 'string' && old.cover ? old.cover : s.names.coverWebPath;
        const edition: Record<string, unknown> = {
          ...old,
          volume: s.volume,
          issue: s.issue,
          month: s.month,
          year: s.year,
          cover: s.coverBytes ? s.names.coverWebPath : keptCover,
          archiveId: s.archiveId,
          pdfFile: s.names.pdfName,
          pageCount: s.pageCount,
        };
        if (s.theme) edition.theme = s.theme; else delete edition.theme;
        if (s.summary) edition.summary = s.summary; else delete edition.summary;

        const files: CommitFile[] = [{ path: s.names.jsonPath, content: JSON.stringify(edition, null, 2) + '\n' }];
        if (s.coverBytes) files.push({ path: s.names.coverRepoPath, content: s.coverBytes });
        job.commit = await commitFiles(job.ctx, files, `${job.existingJson ? 'Replace' : 'Publish'} ${s.names.label} (${s.month} ${s.year})`);
        setStep('save', 'done');
      }
      setPhase('done');
    } catch (e) {
      abortRef.current = null;
      if (e instanceof Blocked) {
        jobRef.current = null;
        setSteps(FRESH_STEPS);
        setPhase('idle');
        setNotice(e.message);
        return;
      }
      if (e instanceof UploadError && e.kind === 'cancelled') {
        jobRef.current = null;
        setSteps(FRESH_STEPS);
        setPhase('idle');
        setNotice('Upload cancelled. Nothing was published.');
        return;
      }
      setStep(current, 'error');
      setPhase('error');
      setError({ step: current, message: e instanceof GithubError || e instanceof UploadError ? e.message : errText(e) });
    }
  };

  /* ------------------------------------------------ render */
  const job = jobRef.current;
  const pct = progress.total > 0 ? Math.min(100, (progress.loaded / progress.total) * 100) : 0;
  const eta = progress.speed > 0 ? formatDuration((progress.total - progress.loaded) / progress.speed) : '';

  const stepLabel: Record<StepKey, string> = {
    check: 'Check access',
    upload: 'Upload the PDF to archive.org',
    save: 'Save the edition to GitHub',
  };

  const idleWarn = idleLeft <= IDLE_WARN_S;
  const editionCount = EDITIONS_OLDEST_FIRST.length;

  /** A password-style box with the Show / Hide switch from the sign-in design. */
  const secretBox = (id: string, key: 'token' | 'access' | 'secret', value: string, set: (v: string) => void, placeholder?: string) => (
    <div className="relative">
      <input
        id={id}
        type={reveal[key] ? 'text' : 'password'}
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        value={value}
        onChange={(e) => set(e.target.value)}
        className={`${inputCls} pr-16`}
      />
      <button
        type="button"
        onClick={() => setReveal((r) => ({ ...r, [key]: !r[key] }))}
        aria-label={`${reveal[key] ? 'Hide' : 'Show'} ${id === 'token' ? 'GitHub token' : id === 'akey' ? 'archive.org access key' : 'archive.org secret key'}`}
        className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded px-2 py-1.5 text-xs font-semibold text-slate-500 hover:text-[#0F766E]"
      >
        {reveal[key] ? 'Hide' : 'Show'}
      </button>
    </div>
  );

  return (
    <div className="relative flex min-h-screen flex-col bg-[#04101C] font-sans antialiased">
      <AdminStage />
      <AdminHeader />

      <main className={`relative z-10 flex-1 px-4 py-8 sm:px-6 sm:py-12 ${signedIn ? '' : 'flex flex-col justify-center'}`}>
        <div className={`mx-auto w-full ${signedIn ? 'max-w-3xl space-y-6' : 'max-w-lg'}`}>
          <div className={signedIn ? 'space-y-2' : 'mb-7 space-y-2 text-center sm:mb-8'}>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-300">{SITE.university} &middot; Editorial Access</p>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">Anuranan Publisher</h1>
            <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
              {signedIn
                ? 'Choose the PDF, check the details, press Publish. The cover, page count, upload and website update are done for you.'
                : 'Sign in with your session credentials to manage editions.'}
            </p>
          </div>

        {booting ? (
          <div className="flex items-center justify-center gap-3 text-sm text-slate-300"><Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Loading…</div>
        ) : !creds || !repoInfo ? (
          /* ---------------- sign in */
          <section className={`${editorialCard} space-y-5 p-6 sm:p-8`} aria-label="Sign in">
            <div className="space-y-1.5">
              <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#04101C]"><KeyRound className="h-[18px] w-[18px] text-[#0F766E]" aria-hidden="true" /> Sign in</h2>
              <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                Session-only credentials held in this browser tab until you close it or sign out.
              </p>
            </div>
            {signInError && <Alert tone="error">{signInError}</Alert>}
            <form onSubmit={signIn} noValidate className="space-y-4">
              <Field label="GitHub token" htmlFor="token" hint="A fine-grained token with Contents: Read and write on the Anuranan repository.">
                {secretBox('token', 'token', tokenIn, setTokenIn, 'github_pat_...')}
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="archive.org access key" htmlFor="akey">
                  {secretBox('akey', 'access', accessIn, setAccessIn)}
                </Field>
                <Field label="archive.org secret key" htmlFor="skey">
                  {secretBox('skey', 'secret', secretIn, setSecretIn)}
                </Field>
              </div>
              <p className="text-xs leading-relaxed text-slate-500">
                The two archive.org keys are on <a className="text-[#0F766E] underline underline-offset-2 hover:text-[#0D645D]" href="https://archive.org/account/s3.php" target="_blank" rel="noopener noreferrer">archive.org/account/s3.php</a> when you are signed in to the college account.
                They cannot be checked until the first upload. How to get the token: see ADMIN-GUIDE.md, Part 1, step 6.
              </p>
              <button type="submit" disabled={signingIn} className={btnPrimary}>
                {signingIn && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} {signingIn ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
            <p className="border-t border-slate-200 pt-4 text-xs text-slate-600 sm:text-sm">
              Fixing an old issue instead? Sign in first. The Editor opens from the signed-in screen.
            </p>
          </section>
        ) : (
          <>
            {/* ---------------- session */}
            <section className={`${editorialCard} space-y-4 p-5 sm:p-7`} aria-label="Session">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-[#04101C]">
                  <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-[#0F766E] motion-reduce:animate-none" aria-hidden="true" />
                  <span>Signed in &middot; saving to <strong>{repoInfo.repo}</strong> ({repoInfo.branch})</span>
                </div>
                <button
                  type="button"
                  onClick={() => signOut()}
                  disabled={phase === 'running'}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3.5 text-xs font-semibold text-[#04101C] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
                </button>
              </div>
              <div className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border px-3.5 py-2.5 text-xs ${idleWarn ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-slate-200 bg-slate-50 text-slate-500'}`} role={idleWarn ? 'status' : undefined}>
                <span className="inline-flex items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {idleWarn ? 'You will be signed out soon because of inactivity.' : `Signs out automatically after ${IDLE_LIMIT_S / 60} minutes without activity.`}
                </span>
                <span className="inline-flex items-center gap-3">
                  <span className="font-mono font-semibold text-[#04101C]">{fmtClock(idleLeft)} left</span>
                  {idleWarn && (
                    <button type="button" onClick={() => { lastActive.current = Date.now(); setIdleLeft(IDLE_LIMIT_S); }} className="min-h-8 cursor-pointer rounded-md bg-[#0F766E] px-3 font-semibold text-white hover:bg-[#0D645D]">
                      Stay signed in
                    </button>
                  )}
                </span>
              </div>
            </section>

            {/* ---------------- website + editor */}
            <section className={`${editorialCard} grid gap-5 p-5 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-7 sm:p-7`} aria-label="Website and editor">
              <div className="flex items-center gap-4 rounded-xl border border-[#DCE5E8] bg-slate-50 px-5 py-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0F766E]/10 text-[#0F766E]">
                  <Library className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-3xl font-bold leading-none tracking-tight text-[#04101C]">{editionCount}</p>
                  <p className="mt-1 text-xs font-medium text-slate-600">{editionCount === 1 ? 'edition is' : 'editions are'} on the website</p>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <h2 className="text-base font-bold tracking-tight text-[#04101C]">Fix an old issue</h2>
                  <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">Change the title, summary or details of an edition that is already published.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <a href="/admin/cms/" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#04101C] px-4 font-semibold text-white transition-colors hover:bg-[#0F766E]">
                    <PencilLine className="h-4 w-4" aria-hidden="true" /> Open the Editor
                  </a>
                  {LATEST_EDITION && (
                    <a href={`/#/edition/${LATEST_EDITION.id}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-medium text-slate-600 underline underline-offset-2 hover:text-[#04101C]">
                      View latest edition
                    </a>
                  )}
                </div>
              </div>
            </section>

            {/* ---------------- 1. PDF */}
            <Card n={1} title="Magazine PDF">
              {!file ? (
                <label
                  onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={onDrop}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-10 text-center transition-colors focus-within:ring-2 focus-within:ring-teal/40 ${dragging ? 'border-teal bg-mint' : 'border-mint-deep bg-surface hover:bg-mint/60'}`}
                >
                  <Upload className="h-8 w-8 text-teal" aria-hidden="true" />
                  <span className="text-sm font-semibold text-navy">Drop the PDF here, or click to choose it</span>
                  <span className="text-xs text-muted">Files up to about 500 MB upload reliably. Compress larger ones first.</span>
                  <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => { void chooseFile(e.target.files?.[0]); e.target.value = ''; }} />
                </label>
              ) : (
                <div className="flex flex-col gap-5 sm:flex-row">
                  <div className="w-36 shrink-0 self-center sm:self-start">
                    <div className="flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg border border-line bg-mint shadow-sm">
                      {reading ? (
                        <Loader2 className="h-6 w-6 animate-spin text-teal" aria-label="Reading the PDF" />
                      ) : coverMode === 'keep' && existing ? (
                        <img src={existing.coverImage} alt="Current cover" className="h-full w-full object-cover object-top" />
                      ) : coverUrl ? (
                        <img src={coverUrl} alt="Cover preview" className="h-full w-full object-cover object-top" />
                      ) : (
                        <ImagePlus className="h-7 w-7 text-muted" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-1.5 text-center text-[11px] text-muted">
                      {coverMode === 'custom' ? 'Your image' : coverMode === 'keep' ? 'Current cover (kept)' : 'Page 1 of the PDF'}
                    </p>
                  </div>
                  <div className="min-w-0 flex-1 space-y-3">
                    <p className="flex items-start gap-2 text-sm text-navy">
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                      <span className="min-w-0 break-words"><strong>{file.name}</strong><br /><span className="text-muted">{formatBytes(file.size)}{pdfResult && pdfResult.pageCount > 0 ? ` · ${pdfResult.pageCount} pages` : ''}</span></span>
                    </p>
                    {file.size > BIG_FILE && (
                      <Alert tone="warn">This is a large file ({formatBytes(file.size)}). It may take a long time and can fail on a weak connection. Compressing it first is safer. Keep this tab open.</Alert>
                    )}
                    {pdfResult?.warning && <Alert tone="warn">{pdfResult.warning}</Alert>}
                    {coverError && <Alert tone="error">{coverError}</Alert>}
                    <div className="flex flex-wrap gap-2">
                      <label className={`${btnSecondary} cursor-pointer ${locked ? 'pointer-events-none opacity-50' : ''}`}>
                        <ImagePlus className="h-4 w-4" aria-hidden="true" /> Use a different cover image
                        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={locked} onChange={(e) => { void chooseCover(e.target.files?.[0]); e.target.value = ''; }} />
                      </label>
                      {coverMode === 'custom' && pdfResult?.cover && (
                        <button type="button" disabled={locked} onClick={() => setCoverMode('pdf')} className={btnSecondary}>Use the cover from the PDF</button>
                      )}
                      {existing && coverMode !== 'keep' && (
                        <button type="button" disabled={locked} onClick={() => setCoverMode('keep')} className={btnSecondary}>Keep the current cover</button>
                      )}
                      {coverMode === 'keep' && (
                        <button type="button" disabled={locked} onClick={() => setCoverMode(pdfResult?.cover ? 'pdf' : 'custom')} className={btnSecondary}>Change cover</button>
                      )}
                      <button type="button" disabled={locked} onClick={clearFile} className={btnSecondary}>
                        <X className="h-4 w-4" aria-hidden="true" /> Choose a different PDF
                      </button>
                    </div>
                  </div>
                </div>
              )}
              {fileError && <div className="mt-4"><Alert tone="error">{fileError}</Alert></div>}
            </Card>

            {/* ---------------- 2. details */}
            <Card n={2} title="Edition details">
              <fieldset disabled={locked} className="space-y-4">
                <p className="text-xs text-muted">Suggested after {LATEST_EDITION ? `Volume ${LATEST_EDITION.volume} · Issue ${String(LATEST_EDITION.issue).padStart(2, '0')}` : 'nothing yet'}. Change anything that is not right.</p>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <Field label="Volume" htmlFor="vol"><input id="vol" type="number" inputMode="numeric" min={1} value={volume} onChange={(e) => setVolume(e.target.value)} className={inputCls} /></Field>
                  <Field label="Issue" htmlFor="iss"><input id="iss" type="number" inputMode="numeric" min={1} value={issue} onChange={(e) => setIssue(e.target.value)} className={inputCls} /></Field>
                  <Field label="Month" htmlFor="mon">
                    <select id="mon" value={month} onChange={(e) => setMonth(e.target.value)} className={inputCls}>
                      {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </Field>
                  <Field label="Year" htmlFor="yr"><input id="yr" type="number" inputMode="numeric" min={2000} max={2100} value={year} onChange={(e) => setYear(e.target.value)} className={inputCls} /></Field>
                </div>
                <Field label="Theme (optional)" htmlFor="theme" hint="A short title for the issue.">
                  <input id="theme" type="text" value={theme} onChange={(e) => setTheme(e.target.value)} className={inputCls} />
                </Field>
                <Field label="Short summary (optional)" htmlFor="sum" hint="Two or three sentences about what is in this issue.">
                  <textarea id="sum" rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} className={`${inputCls} h-auto py-2.5`} />
                </Field>

                {replaceNeeded && (
                  <Alert tone="warn">
                    <p><strong>{names.label} is already on the website.</strong> Publishing will replace its PDF link, cover and page count{existing ? ' (its theme and summary are filled in below so you can keep them)' : ''}.</p>
                    <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
                      <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} className="h-4 w-4 accent-teal" /> Replace the existing edition
                    </label>
                  </Alert>
                )}
                {itemTaken && (
                  <Alert tone="warn">
                    <p>An item named <strong>{archiveId}</strong> already exists on archive.org.</p>
                    <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
                      <input type="checkbox" checked={reuseItem} onChange={(e) => setReuseItem(e.target.checked)} className="h-4 w-4 accent-teal" /> Use the existing archive.org item
                    </label>
                  </Alert>
                )}

                <details open={advancedOpen} onToggle={(e) => setAdvancedOpen((e.currentTarget as HTMLDetailsElement).open)} className="rounded-xl border border-line bg-surface px-4 py-3">
                  <summary className="cursor-pointer text-sm font-semibold text-navy">More options</summary>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <Field label="Number of pages" htmlFor="pages" hint="Filled in from the PDF. Change it only if it is wrong.">
                      <input id="pages" type="number" inputMode="numeric" min={1} value={pageCountIn} onChange={(e) => setPageCountIn(e.target.value)} className={inputCls} />
                    </Field>
                    <Field label="archive.org item name" htmlFor="aid" hint="Becomes the address archive.org/details/…  It cannot be changed later.">
                      <input id="aid" type="text" spellCheck={false} value={archiveId} onChange={(e) => { setArchiveIdTouched(true); setArchiveIdIn(e.target.value); }} className={inputCls} />
                    </Field>
                  </div>
                  <p className="mt-3 text-xs text-muted">The PDF will be stored as <strong>{names.pdfName}</strong>.</p>
                </details>
              </fieldset>
            </Card>

            {/* ---------------- 3. publish */}
            <div ref={publishCard} className="scroll-mt-4">
            <Card n={3} title="Publish">
              {phase === 'idle' && (
                <div className="space-y-4">
                  <ol className="list-inside list-decimal space-y-1 text-sm text-muted">
                    <li>The PDF is uploaded to archive.org.</li>
                    <li>The edition and its cover are saved to GitHub.</li>
                    <li>The website rebuilds itself and shows the new edition in a minute or two.</li>
                  </ol>
                  {notice && <Alert tone="warn">{notice}</Alert>}
                  {problems.length > 0 && file && (
                    <ul className="list-disc space-y-0.5 pl-5 text-sm text-amber-800">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
                  )}
                  <button type="button" onClick={() => void publish()} disabled={problems.length > 0} className={btnPrimary}>
                    <Upload className="h-4 w-4" aria-hidden="true" /> Publish edition
                  </button>
                  {!file && <p className="text-sm text-muted">Choose the PDF in step 1 first.</p>}
                </div>
              )}

              {phase !== 'idle' && (
                <div className="space-y-4">
                  <ol className="space-y-3">
                    {(['check', 'upload', 'save'] as StepKey[]).map((k) => (
                      <li key={k} className="flex items-start gap-3 text-sm">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
                          {steps[k] === 'done' ? <CircleCheck className="h-5 w-5 text-emerald-600" />
                            : steps[k] === 'active' ? <Loader2 className="h-5 w-5 animate-spin text-teal" />
                            : steps[k] === 'error' ? <TriangleAlert className="h-5 w-5 text-red-600" />
                            : <span className="h-3 w-3 rounded-full border-2 border-mint-deep" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className={steps[k] === 'idle' ? 'text-muted' : 'font-semibold text-navy'}>{stepLabel[k]}<span className="sr-only"> ({steps[k]})</span></p>
                          {k === 'upload' && (steps.upload === 'active' || (steps.upload === 'error' && progress.loaded > 0)) && (
                            <div className="mt-2">
                              <div className="h-3 w-full overflow-hidden rounded-full bg-mint" role="progressbar" aria-label="Upload progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
                                <div className="h-full rounded-full bg-teal transition-[width] duration-200" style={{ width: `${pct}%` }} />
                              </div>
                              <p className="mt-1.5 text-xs text-muted" aria-live="off">
                                {Math.round(pct)}% · {formatBytes(progress.loaded)} of {formatBytes(progress.total)}
                                {progress.speed > 0 && ` · ${formatBytes(progress.speed)}/s`}{eta && ` · about ${eta} left`}
                              </p>
                            </div>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>

                  {phase === 'running' && steps.upload === 'active' && (
                    <button type="button" onClick={() => abortRef.current?.abort()} className={btnSecondary}>Cancel upload</button>
                  )}
                  {phase === 'running' && <p className="text-xs text-muted">Keep this tab open until it says Published.</p>}

                  {phase === 'error' && error && (
                    <div className="space-y-3">
                      <Alert tone="error">
                        <p className="font-semibold">
                          {error.step === 'save'
                            ? 'The PDF is on archive.org, but saving to GitHub failed. Nothing has been published on the website yet.'
                            : error.step === 'upload'
                              ? 'The PDF was not uploaded. Nothing has been published.'
                              : 'Nothing has been published.'}
                        </p>
                        <p className="mt-1">{error.message}</p>
                      </Alert>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => void publish()} className={btnPrimary}>Retry</button>
                        <button type="button" onClick={resetPublishing} className={btnSecondary}>Start over</button>
                      </div>
                      {error.step === 'save' && <p className="text-xs text-muted">Retry only repeats the saving step. The PDF is not uploaded again.</p>}
                    </div>
                  )}

                  {phase === 'done' && job && (
                    <div className="space-y-3">
                      <Alert tone="ok">
                        <p className="text-base font-bold">Published.</p>
                        <p className="mt-1">{job.snap.names.label} ({job.snap.month} {job.snap.year}) {job.existingJson ? 'replaced' : 'added'}. The website rebuilds automatically and shows it in about a minute or two.</p>
                      </Alert>
                      <ul className="space-y-1.5 text-sm">
                        <li><a className="inline-flex items-center gap-1.5 font-semibold text-teal underline" href={`/#/edition/${job.snap.names.editionId}`} target="_blank" rel="noopener noreferrer">Open the edition page <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a> <span className="text-muted">(after the website has rebuilt)</span></li>
                        <li><a className="inline-flex items-center gap-1.5 font-semibold text-teal underline" href={`https://archive.org/details/${encodeURIComponent(job.snap.archiveId)}`} target="_blank" rel="noopener noreferrer">The item on archive.org <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a></li>
                        {job.commit && <li><a className="inline-flex items-center gap-1.5 font-semibold text-teal underline" href={job.commit.url} target="_blank" rel="noopener noreferrer">The change on GitHub <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a></li>}
                      </ul>
                      <Alert tone="info">archive.org needs a few minutes, sometimes hours, to prepare the online reader. Until then the reader area on the edition page can be blank; the “Open on archive.org” link below it still works.</Alert>
                      {job.idUnknown && <p className="text-xs text-muted">archive.org could not be asked beforehand whether the item name was free. The upload itself succeeded.</p>}
                      <button type="button" onClick={publishAnother} className={btnPrimary}>Publish another edition</button>
                    </div>
                  )}
                </div>
              )}
            </Card>
            </div>
          </>
        )}

        </div>
      </main>

    </div>
  );
}

function findLatest() {
  return EDITIONS_OLDEST_FIRST[EDITIONS_OLDEST_FIRST.length - 1];
}
