import { Award, BookOpen, Lightbulb, Sparkles } from 'lucide-react';
import { ScienceBackgroundAnimation } from './ScienceBackgroundAnimation';
import { CoverImage } from './CoverImage';
import { EDITIONS_OLDEST_FIRST, editionShortTitle } from '../data/magazineData';
import { editionHref } from '../hooks/useHashRoute';
import { SITE } from '../data/siteConfig';

const FEATURES = [
  { icon: BookOpen, title: 'Share Research', text: 'Contributions from students, scholars and faculty across science and engineering branches.' },
  { icon: Lightbulb, title: 'Foster Innovation', text: 'Nurturing original patents, hardware prototypes, and computational methodologies.' },
  { icon: Sparkles, title: 'Showcase Creativity', text: 'Celebrating scientific writing, cover designs, and creative engineering essays.' },
];

export function AboutSection() {
  // The three newest covers, so this section updates itself when a new issue is added
  const [back, middle, front] = EDITIONS_OLDEST_FIRST.slice(-3);
  const layers = [
    { e: back, cls: 'left-0 top-[8%] w-[70%] -rotate-[9deg] hover:-rotate-[11deg] z-10 shadow-md' },
    { e: middle, cls: 'left-[11%] top-[4%] w-[74%] -rotate-[4deg] hover:-rotate-[6deg] z-20 shadow-lg' },
    { e: front, cls: 'left-[24%] top-0 w-[76%] rotate-3 hover:rotate-1 z-30 shadow-2xl' },
  ].filter((l) => l.e);

  return (
    <section id="about" className="bg-dot-grid relative overflow-hidden bg-white py-20 lg:py-28">
      <ScienceBackgroundAnimation />
      <div aria-hidden="true" className="pointer-events-none absolute left-4 top-10 h-96 w-96 rounded-full bg-mint/80 blur-3xl motion-safe:animate-pulse-glow" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-6 right-6 h-80 w-80 rounded-full bg-aqua/10 blur-2xl motion-safe:animate-float-reverse" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Stacked covers: each one opens that edition */}
          <div className="relative flex justify-center lg:col-span-5">
            <div aria-hidden="true" className="absolute -inset-3 -rotate-2 rounded-3xl bg-mint sm:-inset-6" />
            <div className="relative aspect-[3/3.6] w-full max-w-[320px] sm:max-w-[380px]">
              {layers.map(({ e, cls }) => (
                <a
                  key={e.id}
                  href={editionHref(e.id)}
                  aria-label={`Read ${editionShortTitle(e)}`}
                  className={`absolute aspect-[3/4] overflow-hidden rounded-xl border-4 border-white bg-white transition-transform duration-500 ${cls}`}
                >
                  <CoverImage
                    src={e.coverImage}
                    alt={`Anuranan ${editionShortTitle(e)} cover`}
                    label={editionShortTitle(e)}
                    className="absolute inset-0 h-full w-full"
                  />
                </a>
              ))}
              {layers.length > 0 && (
                <div className="absolute -bottom-3.5 left-2 z-40 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-[11px] font-bold text-navy shadow-md sm:left-5">
                  <Award className="h-3.5 w-3.5 shrink-0 text-teal" aria-hidden="true" />
                  Academic Excellence
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="mb-2 flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-teal">About</span>
              <div className="h-px w-8 bg-aqua" aria-hidden="true" />
            </div>
            <h2 className="font-display mb-5 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">About {SITE.name}</h2>
            <p className="mb-10 text-base leading-relaxed text-ink sm:text-lg">
              {SITE.name} is the e-Magazine of the {SITE.school} (SST), {SITE.university}. It is a platform for
              students, scholars and faculty to share their research, ideas and innovations in science, engineering
              and technology. Through critical reviews, student project galleries, patent highlights and
              interdisciplinary breakthroughs, {SITE.name} preserves the university’s living legacy of academic
              excellence.
            </p>

            <ul className="grid grid-cols-1 gap-6 border-t border-line pt-6 sm:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, text }, i) => (
                <li
                  key={title}
                  className={`group flex flex-col items-center text-center sm:items-start sm:text-left ${
                    i > 0 ? 'sm:border-l sm:border-line sm:pl-6' : ''
                  }`}
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-mint text-teal transition-colors duration-300 group-hover:bg-teal group-hover:text-white">
                    <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <h3 className="mb-1 text-base font-bold text-navy">{title}</h3>
                  <p className="text-sm leading-normal text-muted">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
