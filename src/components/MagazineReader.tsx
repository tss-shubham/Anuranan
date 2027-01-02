import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Link2,
  Loader2,
  Maximize,
  Minimize,
  RefreshCw,
} from 'lucide-react';
import { CoverImage } from './CoverImage';
import {
  EDITIONS_OLDEST_FIRST,
  LATEST_EDITION,
  archiveDetailsUrl,
  archiveDownloadUrl,
  archiveEmbedUrl,
  editionShortTitle,
  editionTitle,
  pad2,
  type Edition,
} from '../data/magazineData';
import { editionHref } from '../hooks/useHashRoute';
import { SITE } from '../data/siteConfig';

const SLOW_LOAD_MS = 12000;

const card = 'rounded-2xl border border-line bg-white shadow-sm';

/** Works on plain http and inside iframes too, where navigator.clipboard can be unavailable. */
async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    el.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(el);
    el.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(el);
    return ok;
  }
}

const citationFor = (e: Edition) =>
  `${SITE.name} E-Magazine (${e.year}). Volume ${e.volume}, Issue ${e.issue}${e.theme ? `: ${e.theme}` : ''}. ` +
  `${SITE.school}, ${SITE.university}. Retrieved from ${archiveDetailsUrl(e)}`;

/** Keyed by edition id, so loading state resets cleanly when the reader switches editions. */
function Viewer({ edition }: { edition: Edition }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canFullscreen = typeof document !== 'undefined' && document.fullscreenEnabled === true;

  // Offer the archive.org link if the reader has not opened after a while (restarts on every reload)
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), SLOW_LOAD_MS);
    return () => clearTimeout(t);
  }, [reloadKey]);

  // Stay in sync when the user leaves fullscreen with Esc or the browser's own button
  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === boxRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void boxRef.current?.requestFullscreen().catch(() => undefined);
  };

  const reload = () => {
    setLoaded(false);
    setSlow(false);
    setReloadKey((k) => k + 1);
  };

  const toolBtn =
    'inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-navy transition-colors hover:border-aqua hover:bg-mint';

  return (
    <section
      ref={boxRef}
      aria-label={`${editionTitle(edition)} reader`}
      className={`flex flex-col overflow-hidden border border-line bg-white shadow-sm ${
        isFullscreen ? 'h-screen rounded-none bg-navy' : 'rounded-2xl'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="truncate font-display text-sm font-bold text-navy">{editionTitle(edition)}</span>
          <span className="hidden items-center gap-1.5 rounded-full border border-mint-deep bg-mint px-2.5 py-0.5 text-[11px] font-semibold text-teal sm:inline-flex">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-aqua" aria-hidden="true" />
            Hosted via archive.org
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={reload} className={toolBtn}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Reload reader
          </button>
          {canFullscreen && (
            <button type="button" onClick={toggleFullscreen} className={toolBtn}>
              {isFullscreen ? <Minimize className="h-3.5 w-3.5" aria-hidden="true" /> : <Maximize className="h-3.5 w-3.5" aria-hidden="true" />}
              {isFullscreen ? 'Exit full screen' : 'Full screen'}
            </button>
          )}
        </div>
      </div>

      <div
        className={`relative bg-[#07111f] ${
          isFullscreen ? 'min-h-0 flex-1' : 'h-[72vh] min-h-[480px] lg:h-[calc(100vh-14rem)] lg:min-h-[640px]'
        }`}
      >
        {!loaded && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white px-6 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-teal" aria-hidden="true" />
            <p className="text-sm font-semibold text-navy">Opening {editionShortTitle(edition)}…</p>
            {slow && (
              <p className="max-w-sm text-xs text-muted">
                This is taking longer than usual. You can open the magazine directly on archive.org instead.
              </p>
            )}
            {slow && (
              <a
                href={archiveDetailsUrl(edition)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal px-4 text-sm font-semibold text-white hover:bg-navy"
              >
                Open on archive.org <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
        <iframe
          key={reloadKey}
          src={archiveEmbedUrl(edition)}
          title={`Anuranan ${editionTitle(edition)} reader`}
          allowFullScreen
          onLoad={() => setLoaded(true)}
          className="h-full w-full border-0"
        />
      </div>

      {/* Always visible: a browser reports "loaded" even when the frame shows an error page */}
      <div className="flex flex-col justify-between gap-2 border-t border-line bg-surface px-4 py-3 text-xs text-muted sm:flex-row sm:items-center sm:px-5">
        <span>Reader not showing, or too small on your phone?</span>
        <div className="flex flex-wrap items-center gap-4 font-semibold">
          <a
            href={archiveDetailsUrl(edition)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 text-teal hover:text-navy hover:underline"
          >
            Open on archive.org <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

const SHARE_ICONS = {
  linkedin:
    'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z',
  whatsapp:
    'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z',
  x: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
};

function ShareLink({ href, label, path }: { href: string; label: string; path: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-muted transition-colors hover:border-aqua hover:text-teal"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
        <path d={path} />
      </svg>
    </a>
  );
}

function SpecRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2.5">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="text-right font-semibold text-navy">{children}</dd>
    </div>
  );
}

export function MagazineReader({ edition }: { edition: Edition }) {
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = (msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  };

  /* Download: saves the PDF straight to the device. If the browser is not allowed to fetch it (or the item has no single PDF
     to save), the plain link opens instead, so the button always leads to the file. */
  const [dl, setDl] = useState<{ busy: boolean; pct: number | null }>({ busy: false, pct: null });
  const dlAbort = useRef<AbortController | null>(null);
  useEffect(() => () => dlAbort.current?.abort(), []);

  const startDownload = async (ev: MouseEvent<HTMLAnchorElement>) => {
    // Let a ctrl/cmd/shift/middle click, and editions without one named PDF, use the normal link.
    if (!edition.pdfFile || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    ev.preventDefault();
    if (dl.busy) return;
    const url = archiveDownloadUrl(edition);
    const ctl = new AbortController();
    dlAbort.current = ctl;
    setDl({ busy: true, pct: null });
    try {
      const res = await fetch(url, { signal: ctl.signal });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const total = Number(res.headers.get('content-length')) || 0;
      const reader = res.body.getReader();
      const parts: Uint8Array<ArrayBuffer>[] = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value as Uint8Array<ArrayBuffer>);
        got += value.length;
        if (total) setDl({ busy: true, pct: Math.min(99, Math.round((got / total) * 100)) });
      }
      const blob = new Blob(parts, { type: 'application/pdf' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${SITE.name}-Volume-${edition.volume}-Issue-${pad2(edition.issue)}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      showToast('Download started.');
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      window.open(url, '_blank', 'noopener,noreferrer'); // fallback: let the browser fetch it
      showToast('Opening the file. Save it from the new tab if it does not download.');
    } finally {
      setDl({ busy: false, pct: null });
    }
  };

  const copy = async (text: string, okMsg: string) =>
    showToast((await copyToClipboard(text)) ? okMsg : 'Could not copy. Please copy it by hand.');

  const index = EDITIONS_OLDEST_FIRST.findIndex((e) => e.id === edition.id);
  const older = index > 0 ? EDITIONS_OLDEST_FIRST[index - 1] : null;
  const newer = index < EDITIONS_OLDEST_FIRST.length - 1 ? EDITIONS_OLDEST_FIRST[index + 1] : null;
  const isLatest = LATEST_EDITION?.id === edition.id;
  // Newest first, never the edition being read
  const more = [...EDITIONS_OLDEST_FIRST].reverse().filter((e) => e.id !== edition.id).slice(0, 2);

  const title = editionTitle(edition);
  const pageUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = `Read ${SITE.name} ${title} (${edition.month} ${edition.year})`;
  const enc = encodeURIComponent;

  const navCls = 'group flex flex-1 flex-col py-1.5 transition-colors';

  return (
    <div className="bg-surface">
      {/* Edition header band */}
      <section className="relative overflow-hidden border-b border-white/10 bg-navy text-white">
        <div className="bg-hero-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-aqua/15 blur-3xl" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <a href="#editions" className="mb-5 inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-aqua hover:text-white sm:text-sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All editions
          </a>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-aqua">
                <span>{SITE.school}</span>
                {isLatest && (
                  <>
                    <span className="h-1 w-1 rounded-full bg-aqua" aria-hidden="true" />
                    <span className="rounded-full border border-aqua/30 bg-aqua/20 px-2 py-0.5 text-white">Latest Release</span>
                  </>
                )}
              </div>

              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">{title}</h1>

              {edition.theme && <p className="font-serif text-lg italic leading-snug text-aqua sm:text-xl">{edition.theme}</p>}

              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-medium">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-slate-200">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  {edition.month} {edition.year}
                </span>
                {edition.pageCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-slate-200">
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    {edition.pageCount} pages
                  </span>
                )}
                {SITE.issn && (
                  <span className="inline-flex items-center rounded-full border border-aqua/30 bg-aqua/20 px-3 py-1 text-white">ISSN {SITE.issn}</span>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <a
                href={archiveDownloadUrl(edition)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={startDownload}
                aria-busy={dl.busy}
                className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-teal px-5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-aqua sm:text-sm aria-busy:pointer-events-none aria-busy:opacity-80"
              >
                {dl.busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}{' '}
                {dl.busy ? (dl.pct !== null ? `Downloading ${dl.pct}%` : 'Downloading…') : edition.pdfFile ? 'Download PDF' : 'Download files'}
              </a>
              <a
                href={archiveDetailsUrl(edition)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-white px-4 text-xs font-semibold text-navy shadow-sm transition-colors hover:bg-mint sm:text-sm"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" /> Open on archive.org
              </a>
              <button
                type="button"
                onClick={() => copy(citationFor(edition), 'Citation copied to clipboard.')}
                className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/25 bg-white/5 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/10 sm:text-sm"
              >
                <Copy className="h-4 w-4" aria-hidden="true" /> Copy Citation
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* The reader must stay wider than ~800px, or archive.org switches itself to single-page. Side-by-side only from xl. */}
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-8">
          {/* Main column */}
          <div className="min-w-0 space-y-6">
            <Viewer key={edition.id} edition={edition} />

            <section className={`${card} space-y-6 p-5 sm:p-7`}>
              {(edition.theme || edition.summary) && (
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-teal">
                    <span>Editorial Overview</span>
                    <span className="h-px w-8 bg-aqua" aria-hidden="true" />
                  </div>
                  {edition.theme && <h2 className="font-display text-xl font-extrabold tracking-tight text-navy sm:text-2xl">{edition.theme}</h2>}
                  {edition.summary && <p className="text-sm leading-relaxed text-muted">{edition.summary}</p>}
                </div>
              )}

              <div className={`flex flex-wrap items-center justify-between gap-3 ${edition.theme || edition.summary ? 'border-t border-line pt-5' : ''}`}>
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Share This Edition</span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copy(pageUrl, 'Edition link copied to clipboard.')}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-xs font-semibold text-navy transition-colors hover:border-aqua hover:bg-mint"
                  >
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" /> Copy Link
                  </button>
                  <ShareLink
                    label="Share on LinkedIn"
                    path={SHARE_ICONS.linkedin}
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(pageUrl)}`}
                  />
                  <ShareLink
                    label="Share on WhatsApp"
                    path={SHARE_ICONS.whatsapp}
                    href={`https://api.whatsapp.com/send?text=${enc(`${shareText}: ${pageUrl}`)}`}
                  />
                  <ShareLink
                    label="Share on X"
                    path={SHARE_ICONS.x}
                    href={`https://twitter.com/intent/tweet?text=${enc(shareText)}&url=${enc(pageUrl)}`}
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="min-w-0 space-y-5 xl:sticky xl:top-24">
            <div className={`${card} p-5`}>
              <div className="flex items-start gap-4">
                <div className="aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-mint shadow-md">
                  <CoverImage
                    src={edition.coverImage}
                    alt={`Anuranan ${editionShortTitle(edition)} cover`}
                    label={editionShortTitle(edition)}
                    priority
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-[10px] font-bold uppercase leading-snug tracking-[0.14em] text-teal">{SITE.school}</p>
                  <h2 className="font-display text-base font-extrabold text-navy">{title}</h2>
                  <p className="text-xs text-muted">
                    {edition.month} {edition.year}
                  </p>
                  {edition.pageCount > 0 && <p className="text-xs text-muted">{edition.pageCount} pages</p>}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 text-[11px]">
                <span className="font-medium text-muted">Identifier</span>
                <code className="truncate rounded bg-mint px-2 py-0.5 font-mono text-[10px] text-navy" title={edition.archiveId}>
                  {edition.archiveId}
                </code>
              </div>
            </div>

            <div className={`${card} space-y-3 p-5`}>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-navy">Edition Specs</h3>
              <dl className="divide-y divide-line text-xs">
                <SpecRow label="Format">Digital PDF / BookReader</SpecRow>
                <SpecRow label="Publisher">{SITE.school}</SpecRow>
                <SpecRow label="Archive Host">Internet Archive</SpecRow>
                {SITE.issn && <SpecRow label="ISSN">{SITE.issn}</SpecRow>}
              </dl>
              <button
                type="button"
                onClick={() => copy(citationFor(edition), 'Citation copied to clipboard.')}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-mint text-xs font-bold text-teal transition-colors hover:bg-teal hover:text-white"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy citation
              </button>
            </div>

            <nav aria-label="Other editions" className={`${card} flex divide-x divide-line p-3`}>
              {older ? (
                <a href={editionHref(older.id)} className={`${navCls} items-start pr-3 hover:text-teal`}>
                  <span className="flex items-center gap-1 text-[11px] font-medium text-muted group-hover:text-teal">
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" /> Older
                  </span>
                  <span className="mt-0.5 text-xs font-bold text-navy group-hover:text-teal">{editionShortTitle(older)}</span>
                </a>
              ) : (
                <span className={`${navCls} cursor-not-allowed items-start pr-3 opacity-50`} aria-disabled="true">
                  <span className="text-[11px] font-medium text-muted">← Older</span>
                  <span className="mt-0.5 text-xs font-semibold text-muted">None</span>
                </span>
              )}
              {newer ? (
                <a href={editionHref(newer.id)} className={`${navCls} items-end pl-3 text-right hover:text-teal`}>
                  <span className="flex items-center gap-1 text-[11px] font-medium text-muted group-hover:text-teal">
                    Newer <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="mt-0.5 text-xs font-bold text-navy group-hover:text-teal">{editionShortTitle(newer)}</span>
                </a>
              ) : (
                <span className={`${navCls} cursor-not-allowed items-end pl-3 text-right opacity-50`} aria-disabled="true">
                  <span className="text-[11px] font-medium text-muted">Newer →</span>
                  <span className="mt-0.5 text-xs font-semibold text-muted">None</span>
                </span>
              )}
            </nav>

            {more.length > 0 && (
              <div className={`${card} space-y-3 p-5`}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-navy">More From the Archive</h3>
                  <a href="#editions" className="text-[11px] font-semibold text-teal hover:underline">
                    View all
                  </a>
                </div>
                {more.map((e) => (
                  <a
                    key={e.id}
                    href={editionHref(e.id)}
                    className="flex items-center gap-3 rounded-xl border border-line p-2.5 transition-all hover:border-aqua hover:bg-mint/50"
                  >
                    <div className="aspect-[5/7] w-10 shrink-0 overflow-hidden rounded-lg bg-mint">
                      <CoverImage src={e.coverImage} alt="" label={`V${e.volume}`} className="h-full w-full" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-navy">{editionShortTitle(e)}</p>
                      {e.theme && <p className="truncate text-[11px] text-muted">{e.theme}</p>}
                      <p className="mt-0.5 text-[10px] font-semibold text-teal">
                        {e.month} {e.year}
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Copy confirmation */}
      <div aria-live="polite" role="status" className="pointer-events-none fixed bottom-5 right-5 z-50">
        {toast && (
          <div className="animate-fade-in flex items-center gap-2 rounded-xl border border-aqua/40 bg-navy px-4 py-3 text-xs font-semibold text-white shadow-xl">
            <Check className="h-4 w-4 shrink-0 text-aqua" aria-hidden="true" />
            <span>{toast}</span>
          </div>
        )}
      </div>
    </div>
  );
}
