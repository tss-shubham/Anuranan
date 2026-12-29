import { ArrowRight, Calendar } from 'lucide-react';
import { CoverImage } from './CoverImage';
import { LATEST_EDITION, pad2, editionShortTitle, type Edition } from '../data/magazineData';
import { editionHref } from '../hooks/useHashRoute';

export function EditionCard({ edition }: { edition: Edition }) {
  const isLatest = edition.id === LATEST_EDITION?.id;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_4px_20px_rgba(16,43,63,0.06)] transition-all duration-300 focus-within:border-aqua hover:border-aqua/60 hover:shadow-[0_12px_32px_rgba(8,127,120,0.12)] motion-safe:hover:-translate-y-1.5">
      {isLatest && (
        <span className="absolute right-3 top-3 z-20 rounded-full bg-teal px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-md">
          Latest
        </span>
      )}

      {/* Fixed-size frame: the cover is pinned inside it, so every card is the same height whatever the image's own shape */}
      <div className="relative aspect-[3/4] w-full shrink-0 overflow-hidden bg-mint">
        <div className="absolute inset-3 overflow-hidden rounded-xl bg-white shadow-md transition-shadow duration-300 group-hover:shadow-xl sm:inset-4">
          <CoverImage
            src={edition.coverImage}
            alt={`Anuranan ${editionShortTitle(edition)} cover`}
            label={editionShortTitle(edition)}
            className="absolute inset-0 h-full w-full transition-transform duration-700 motion-safe:group-hover:scale-105"
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h3 className="font-display text-lg font-bold leading-tight text-navy">
            {/* The stretched link makes the whole card clickable and keyboard-focusable */}
            <a href={editionHref(edition.id)} className="after:absolute after:inset-0 after:content-[''] focus:outline-none">
              Volume {edition.volume}
              <span className="sr-only">, Issue {pad2(edition.issue)}</span>
            </a>
          </h3>
          <p className="mt-0.5 text-sm font-medium text-muted" aria-hidden="true">Issue {pad2(edition.issue)}</p>
          {edition.theme && <p className="font-serif mt-1.5 text-sm italic text-teal">{edition.theme}</p>}
          <p className="mt-3 flex items-center gap-1.5 text-sm text-muted">
            <Calendar className="h-4 w-4 text-teal" aria-hidden="true" />
            {edition.month} {edition.year}
            {edition.pageCount > 0 && <span className="text-muted/70">&bull; {edition.pageCount} pp</span>}
          </p>
        </div>

        <div className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-lg bg-mint px-4 text-sm font-semibold text-teal transition-colors duration-300 group-hover:bg-teal group-hover:text-white">
          Read edition
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
        </div>
      </div>
    </article>
  );
}
