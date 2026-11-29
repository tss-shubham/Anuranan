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
    { value: String(list.length), label: list.length === 1 ? 'Edition' : 'Editions', detail: `${first.month} ${first.year} to ${last.month} ${last.year}` },
    { value: String(volumeNumbers.length), label: volumeNumbers.length === 1 ? 'Volume' : 'Volumes', detail: `Volume ${Math.min(...volumeNumbers)} to Volume ${Math.max(...volumeNumbers)}` },
    // Hidden if no edition has a page count yet
    ...(pages > 0
      ? [{ value: pages.toLocaleString('en-IN'), label: 'Pages', detail: 'Research, projects and creative work' }]
      : []),
  ];

  return (
    <section aria-label="Magazine at a glance" className="relative z-20 mx-auto -mt-10 max-w-4xl px-4 sm:-mt-12 sm:px-6">
      <dl
        className={`grid grid-cols-1 divide-y divide-line rounded-2xl border border-mint-deep bg-white/95 px-6 py-2 shadow-[0_12px_32px_rgba(16,43,63,0.08)] backdrop-blur-md sm:divide-x sm:divide-y-0 sm:py-6 ${
          stats.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
        }`}
      >
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col items-center px-4 py-4 text-center sm:py-0">
            <dt className="order-2 mt-1 text-xs font-bold uppercase tracking-wider text-teal">{s.label}</dt>
            <dd className="order-1 text-3xl font-bold tracking-tight text-navy sm:text-4xl">{s.value}</dd>
            <dd className="order-3 mt-1.5 max-w-xs text-xs leading-relaxed text-muted">{s.detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
