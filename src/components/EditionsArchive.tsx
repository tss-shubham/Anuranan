import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpDown, BookOpen, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { EDITIONS_OLDEST_FIRST, matchesQuery, sortEditions, type SortOrder } from '../data/magazineData';
import { EditionCard } from './EditionCard';
import { ScienceBackgroundAnimation } from './ScienceBackgroundAnimation';

export function EditionsArchive() {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOrder>('newest');
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const editions = useMemo(
    () => sortEditions(EDITIONS_OLDEST_FIRST.filter((e) => matchesQuery(e, query)), sort),
    [query, sort],
  );

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  // Jump back to the start whenever the list changes, then refresh the arrow state
  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0 });
    updateArrows();
  }, [editions, updateArrows]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(updateArrows);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateArrows, editions.length]);

  const scrollByPage = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  const arrowCls =
    'flex h-10 w-10 items-center justify-center rounded-lg border border-mint-deep bg-white text-navy shadow-xs transition-colors hover:border-teal hover:bg-teal hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-mint-deep disabled:hover:bg-white disabled:hover:text-navy';

  return (
    <section id="editions" className="relative overflow-hidden bg-surface py-20 lg:py-28">
      <ScienceBackgroundAnimation />
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-1/4 h-80 w-80 rounded-full bg-mint blur-3xl motion-safe:animate-float-slow" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-16 bottom-10 h-80 w-80 rounded-full bg-aqua/5 blur-3xl motion-safe:animate-float-reverse" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="mb-8 flex flex-col justify-between gap-6 border-b border-line pb-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-teal">Digital archive</span>
              <div className="h-px w-8 bg-aqua" aria-hidden="true" />
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">All Editions of Anuranan</h2>
            <p className="mt-2 max-w-xl text-sm text-muted">
              Explore every published volume and issue of The Neotia University’s science &amp; engineering magazine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <label htmlFor="edition-search" className="sr-only">Search editions</label>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="edition-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try “vol 5”, “June 2025”…"
                autoComplete="off"
                className="h-11 w-full rounded-lg border border-mint-deep bg-white pl-9 pr-9 text-sm text-ink shadow-xs placeholder:text-muted/70 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30 [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:bg-mint hover:text-navy"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <label className="flex h-11 items-center rounded-lg border border-mint-deep bg-white px-3 text-sm font-medium text-navy shadow-xs hover:border-teal">
              <ArrowUpDown className="mr-2 h-4 w-4 text-teal" aria-hidden="true" />
              <span className="sr-only">Sort editions</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOrder)}
                className="cursor-pointer bg-transparent pr-1 text-sm font-semibold focus:outline-none"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </label>

            <div className="hidden items-center gap-1.5 border-l border-mint-deep pl-3 md:flex">
              <button type="button" onClick={() => scrollByPage(-1)} disabled={!canLeft} aria-label="Scroll editions left" className={arrowCls}>
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => scrollByPage(1)} disabled={!canRight} aria-label="Scroll editions right" className={arrowCls}>
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <p className="mb-4 text-sm text-muted" role="status" aria-live="polite">
          {query
            ? `Showing ${editions.length} of ${EDITIONS_OLDEST_FIRST.length} editions`
            : `${EDITIONS_OLDEST_FIRST.length} editions`}
        </p>

        {editions.length > 0 ? (
          <div
            ref={trackRef}
            onScroll={updateArrows}
            role="region"
            aria-label="Magazine editions"
            tabIndex={0}
            className="no-scrollbar -mx-2 flex snap-x snap-mandatory items-stretch gap-5 overflow-x-auto scroll-smooth px-2 pb-6 pt-2"
          >
            {editions.map((edition) => (
              <div key={edition.id} className="w-[240px] shrink-0 snap-start sm:w-[260px] lg:w-[280px]">
                <EditionCard edition={edition} />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-mint-deep bg-white py-16 text-center">
            <BookOpen className="mx-auto mb-3 h-12 w-12 text-teal opacity-60" aria-hidden="true" />
            {EDITIONS_OLDEST_FIRST.length === 0 ? (
              <p className="text-base font-medium text-ink">No editions have been published yet. Please check back soon.</p>
            ) : (
              <>
                <p className="text-base font-medium text-ink">No editions match “{query}”.</p>
                <p className="mt-1 text-sm text-muted">Try a volume number, a year, or a month.</p>
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="mt-4 min-h-11 rounded-lg bg-mint px-5 text-sm font-semibold text-teal hover:bg-teal hover:text-white"
                >
                  Show all editions
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
