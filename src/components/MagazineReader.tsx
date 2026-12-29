import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Download, ExternalLink, Loader2, Maximize, Minimize } from 'lucide-react';
import { CoverImage } from './CoverImage';
import {
  EDITIONS_OLDEST_FIRST,
  archiveDetailsUrl,
  archiveDownloadUrl,
  archiveEmbedUrl,
  editionShortTitle,
  editionTitle,
  type Edition,
} from '../data/magazineData';
import { editionHref } from '../hooks/useHashRoute';
import { SITE } from '../data/siteConfig';

const SLOW_LOAD_MS = 12000;

/** Keyed by edition id, so loading state resets cleanly when the reader switches editions. */
function Viewer({ edition }: { edition: Edition }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canFullscreen = typeof document !== 'undefined' && document.fullscreenEnabled === true;

  useEffect(() => {
    const t = setTimeout(() => setSlow(true), SLOW_LOAD_MS);
    return () => clearTimeout(t);
  }, []);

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

  return (
    <div ref={boxRef} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-md">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-2.5">
        <p className="truncate text-sm font-semibold text-navy">{editionTitle(edition)}</p>
        {canFullscreen && (
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-mint-deep bg-white px-3 text-xs font-semibold text-navy hover:bg-mint"
          >
            {isFullscreen ? <Minimize className="h-4 w-4" aria-hidden="true" /> : <Maximize className="h-4 w-4" aria-hidden="true" />}
            {isFullscreen ? 'Exit full screen' : 'Full screen'}
          </button>
        )}
      </div>

      <div className="relative h-[72vh] min-h-[480px] bg-mint/40 lg:h-[calc(100vh-13rem)] lg:min-h-[640px]">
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
          src={archiveEmbedUrl(edition)}
          title={`Anuranan ${editionTitle(edition)} reader`}
          allowFullScreen
          onLoad={() => setLoaded(true)}
          className="h-full w-full border-0"
        />
      </div>

      {/* Always visible: a browser reports "loaded" even when the frame shows an error page */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface px-4 py-2.5 text-xs text-muted">
        <span>Reader not showing, or too small on your phone?</span>
        <a
          href={archiveDetailsUrl(edition)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-teal hover:text-navy"
        >
          Open on archive.org <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

export function MagazineReader({ edition }: { edition: Edition }) {
  const index = EDITIONS_OLDEST_FIRST.findIndex((e) => e.id === edition.id);
  const older = index > 0 ? EDITIONS_OLDEST_FIRST[index - 1] : null;
  const newer = index < EDITIONS_OLDEST_FIRST.length - 1 ? EDITIONS_OLDEST_FIRST[index + 1] : null;

  const navCls = 'flex min-h-14 flex-1 flex-col justify-center rounded-lg border px-3 py-2 text-xs transition-colors';
  const navOn = 'border-mint-deep text-navy hover:bg-mint';
  const navOff = 'cursor-not-allowed border-line text-muted/50';

  return (
    <div className="bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <a href="#editions" className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-teal hover:text-navy">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All editions
        </a>

        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">{editionTitle(edition)}</h1>
            <p className="mt-1 text-sm text-muted">
              {edition.month} {edition.year}
              {edition.pageCount > 0 && ` · ${edition.pageCount} pages`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={archiveDownloadUrl(edition)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal px-4 text-sm font-semibold text-white hover:bg-navy"
            >
              <Download className="h-4 w-4" aria-hidden="true" /> Download PDF
            </a>
            <a
              href={archiveDetailsUrl(edition)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-mint-deep bg-white px-4 text-sm font-semibold text-navy hover:bg-mint"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" /> Open on archive.org
            </a>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Viewer key={edition.id} edition={edition} />

          <aside className="space-y-5">
            <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
              <div className="flex gap-4">
                <div className="aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-lg shadow-md">
                  <CoverImage
                    src={edition.coverImage}
                    alt={`Anuranan ${editionShortTitle(edition)} cover`}
                    label={editionShortTitle(edition)}
                    priority
                    className="h-full w-full"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-teal">{SITE.school}</p>
                  <h2 className="mt-1 text-base font-bold leading-snug text-navy">{editionTitle(edition)}</h2>
                  <p className="mt-1 text-sm text-muted">
                    {edition.month} {edition.year}
                  </p>
                  {edition.pageCount > 0 && <p className="mt-1 text-sm text-muted">{edition.pageCount} pages</p>}
                </div>
              </div>
              {edition.theme && <p className="mt-4 text-sm font-semibold text-navy">{edition.theme}</p>}
              {edition.summary && <p className="mt-2 text-sm leading-relaxed text-muted">{edition.summary}</p>}
            </div>

            <nav aria-label="Other editions" className="flex gap-2 rounded-2xl border border-line bg-white p-3 shadow-sm">
              {older ? (
                <a href={editionHref(older.id)} className={`${navCls} ${navOn}`}>
                  <span className="flex items-center gap-1 text-muted">
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" /> Older
                  </span>
                  <span className="font-semibold">{editionShortTitle(older)}</span>
                </a>
              ) : (
                <span className={`${navCls} ${navOff}`} aria-disabled="true">
                  <span>Older</span>
                  <span>None</span>
                </span>
              )}
              {newer ? (
                <a href={editionHref(newer.id)} className={`${navCls} ${navOn} items-end text-right`}>
                  <span className="flex items-center gap-1 text-muted">
                    Newer <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="font-semibold">{editionShortTitle(newer)}</span>
                </a>
              ) : (
                <span className={`${navCls} ${navOff} items-end text-right`} aria-disabled="true">
                  <span>Newer</span>
                  <span>None</span>
                </span>
              )}
            </nav>
          </aside>
        </div>
      </div>
    </div>
  );
}
