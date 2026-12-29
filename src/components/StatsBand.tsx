import { BookOpen, FileText, Layers } from 'lucide-react';
import { EDITIONS_OLDEST_FIRST } from '../data/magazineData';

/** Every number here is calculated from the edition data, so it can never go out of date. */
export function StatsBand() {
  const list = EDITIONS_OLDEST_FIRST;
  if (list.length === 0) return null;

  const first = list[0];
  const last = list[list.length - 1];
  const volumeNumbers = [...new Set(list.map((e) => e.volume))];
  const pages = list.reduce((sum, e) => sum + e.pageCount, 0);

  const stats = [
    {
      icon: BookOpen,
      value: String(list.length),
      label: list.length === 1 ? 'Edition' : 'Editions',
      detail: `${first.month} ${first.year} to ${last.month} ${last.year}`,
    },
    {
      icon: Layers,
      value: String(volumeNumbers.length),
      label: volumeNumbers.length === 1 ? 'Volume' : 'Volumes',
      detail: `Volume ${Math.min(...volumeNumbers)} to Volume ${Math.max(...volumeNumbers)}`,
    },
    // Hidden if no edition has a page count yet
    ...(pages > 0
      ? [{ icon: FileText, value: pages.toLocaleString('en-IN'), label: 'Pages', detail: 'Research, projects and creative work' }]
      : []),
  ];

  return (
    <section aria-label="Magazine at a glance" className="relative z-20 mx-auto -mt-8 max-w-4xl px-4 sm:-mt-10 sm:px-6">
      <dl
        className={`grid grid-cols-1 divide-y divide-line rounded-2xl border border-mint-deep bg-white px-4 py-2 shadow-[0_12px_32px_rgba(16,43,63,0.1)] sm:divide-x sm:divide-y-0 sm:px-4 sm:py-6 ${
          stats.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
        }`}
      >
        {stats.map(({ icon: Icon, value, label, detail }) => (
          <div key={label} className="flex items-center gap-3.5 px-2 py-3.5 sm:gap-4 sm:px-6 sm:py-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-mint-deep bg-mint text-teal sm:h-11 sm:w-11">
              <Icon className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <dd className="text-xl font-extrabold leading-none tracking-tight text-navy sm:text-2xl">{value}</dd>
                <dt className="text-[10px] font-bold uppercase tracking-widest text-teal">{label}</dt>
              </div>
              <dd className="mt-1 text-xs leading-snug text-muted">{detail}</dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}
