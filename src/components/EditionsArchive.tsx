import { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, BookOpen, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { EDITIONS_OLDEST_FIRST, matchesQuery, sortEditions, type SortOrder } from '../data/magazineData';
import { EditionCard } from './EditionCard';
import { ScienceBackgroundAnimation } from './ScienceBackgroundAnimation';
import { SITE } from '../data/siteConfig';

const PAGE_SIZE = 6;

export function EditionsArchive() {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOrder>('newest');
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () => sortEditions(EDITIONS_OLDEST_FIRST.filter((e) => matchesQuery(e, query)), sort),
    [query, sort],
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const clampedPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((clampedPage - 1) * PAGE_SIZE, clampedPage * PAGE_SIZE);

  // Back to page 1 whenever the search or sort changes
  useEffect(() => setPage(1), [query, sort]);

  const arrowCls =
    'flex h-9 w-9 items-center justify-center rounded-xl border border-mint-deep bg-white text-navy shadow-xs transition-colors hover:border-teal hover:bg-teal hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-mint-deep disabled:hover:bg-white disabled:hover:text-navy';

  return (
    <section id="editions" className="bg-surface relative overflow-hidden border-t border-line py-20 lg:py-28">
      <ScienceBackgroundAnimation />
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-1/4 h-80 w-80 rounded-full bg-mint blur-3xl motion-safe:animate-float-slow" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-16 bottom-10 h-80 w-80 rounded-full bg-aqua/5 blur-3xl motion-safe:animate-float-reverse" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-teal">Digital archive</span>
              <div className="h-px w-8 bg-aqua" aria-hidden="true" />
            </div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">All Editions of {SITE.name}</h2>
            <p className="max-w-xl text-sm text-muted">
              Explore every published volume and issue of The Neotia University’s science &amp; engineering magazine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[180px] flex-1 sm:flex-none">
              <label htmlFor="edition-search" className="sr-only">Search editions</label>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="edition-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try “vol 5”, “June 2025”…"
                autoComplete="off"
                className="h-11 w-full rounded-xl border border-mint-deep bg-white pl-9 pr-9 text-xs font-medium text-navy shadow-xs placeholder:text-muted/70 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30 sm:w-56 [&::-webkit-search-cancel-button]:hidden"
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

            <label className="flex h-11 shrink-0 items-center rounded-full border border-mint-deep bg-white px-4 text-xs font-semibold text-navy shadow-xs hover:border-teal">
              <ArrowUpDown className="mr-2 h-3.5 w-3.5 text-teal" aria-hidden="true" />
              <span className="sr-only">Sort editions</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOrder)}
                className="cursor-pointer bg-transparent pr-1 focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </label>

            <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-mint-deep bg-mint px-3 py-2 text-xs font-bold text-teal">
              {filtered.length} {filtered.length === 1 ? 'Edition' : 'Editions'}
            </span>

            <div className="flex shrink-0 items-center gap-1.5">
              <button type="button" onClick={() => setPage((p) => p - 1)} disabled={clampedPage <= 1} aria-label="Previous page" className={arrowCls}>
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setPage((p) => p + 1)} disabled={clampedPage >= totalPages} aria-label="Next page" className={arrowCls}>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <p className="mb-5 flex items-center justify-between text-xs font-medium text-muted" role="status" aria-live="polite">
          <span>
            {query
              ? `Showing ${filtered.length} of ${EDITIONS_OLDEST_FIRST.length} editions`
              : `${EDITIONS_OLDEST_FIRST.length} editions`}
          </span>
          {filtered.length > 0 && <span>Page {clampedPage} of {totalPages}</span>}
        </p>

        {pageItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((edition) => (
              <EditionCard key={edition.id} edition={edition} />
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
