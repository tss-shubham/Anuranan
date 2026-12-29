import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { CAMPUS_SLIDES, EDITIONS_OLDEST_FIRST, LATEST_EDITION, pad2 } from '../data/magazineData';
import { editionHref } from '../hooks/useHashRoute';
import { SITE } from '../data/siteConfig';
import { CoverImage } from './CoverImage';

const AUTO_MS = 6000;

export function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const touchX = useRef<number | null>(null);
  const count = CAMPUS_SLIDES.length;

  const go = (i: number) => setCurrent((i + count) % count);

  // Auto-advance, always on (except when the device asks for reduced motion).
  // It used to pause on mouse hover over the whole section, which — since the
  // section fills most of the screen — meant it froze on almost any visit.
  // A timer per photo (not one repeating timer), so clicking a dot restarts the
  // full 6 seconds and the dot's progress bar always stays in step with it.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setCurrent((c) => (c + 1) % count), AUTO_MS);
    return () => clearTimeout(t);
  }, [current, count]);

  // The three most recent covers for the fanned stack: oldest-of-the-three in back, latest in front.
  const [thirdNewest, secondNewest, newest] = EDITIONS_OLDEST_FIRST.slice(-3);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Campus photos"
      className="relative overflow-hidden bg-navy text-white"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(current + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {/* Crossfading campus photos */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        {CAMPUS_SLIDES.map((slide, i) => (
          <img
            key={slide.id}
            src={slide.image}
            alt={slide.alt}
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
            onError={(e) => (e.currentTarget.style.display = 'none')}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
              i === current ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(8,21,38,0.92) 0%, rgba(16,43,63,0.78) 52%, rgba(8,127,120,0.4) 100%)' }} />
        <div className="absolute inset-x-0 bottom-0 h-24" style={{ background: 'linear-gradient(to top, rgba(16,43,63,0.95), transparent)' }} />
      </div>

      {/* Faint grid + ambient glows */}
      <div className="bg-hero-grid pointer-events-none absolute inset-0 z-0 opacity-60" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-24 -top-32 z-0 h-[28rem] w-[28rem] max-w-full rounded-full bg-aqua/20 blur-3xl motion-safe:animate-pulse-glow" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-8 bottom-8 z-0 h-[26rem] w-[26rem] max-w-full rounded-full bg-teal/20 blur-3xl motion-safe:animate-float-reverse" aria-hidden="true" />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-20">
        {/* Left: editorial content */}
        <div className="space-y-5 sm:space-y-6 lg:col-span-7">
          <div className="space-y-3 sm:space-y-4">
            <h1 className="font-display text-[clamp(2.1rem,5.5vw,3.625rem)] font-extrabold leading-[1.06] tracking-tight text-white">
              {SITE.name.toUpperCase()}
              <span className="mt-1 block font-serif text-[clamp(1.65rem,4.4vw,3.25rem)] font-normal italic text-aqua">
                Echoes of Innovation
              </span>
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-white/80 sm:text-base lg:text-[17px]">
              {SITE.tagline}. Showcasing peer-reviewed student research, prototypes, patents, and creative
              scientific inquiry from {SITE.university}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#editions"
              className="group inline-flex min-h-12 items-center gap-2 rounded-full bg-aqua px-6 py-3 text-xs font-bold text-navy shadow-lg shadow-aqua/20 transition-all hover:-translate-y-0.5 hover:bg-white sm:text-sm"
            >
              Explore editions
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </a>
            {LATEST_EDITION && (
              <a
                href={editionHref(LATEST_EDITION.id)}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-xs font-semibold text-white backdrop-blur-md transition-all hover:bg-white/15 sm:text-sm"
              >
                <BookOpen className="h-4 w-4 shrink-0 text-aqua" aria-hidden="true" />
                Read Latest Issue
              </a>
            )}
          </div>

          <div className="flex items-center gap-2 pt-1" role="group" aria-label="Choose photo">
            {CAMPUS_SLIDES.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show photo ${i + 1} of ${count}`}
                aria-current={i === current}
                className="flex h-5 items-center justify-center px-0.5"
              >
                {/* Active dot: a wide track that fills with colour as the timer runs. Others: small dots. */}
                <span
                  className={`relative block h-1.5 overflow-hidden rounded-full transition-all duration-500 ease-out ${
                    i === current ? 'w-10 bg-white/25' : 'w-2.5 bg-white/30 hover:bg-white/50'
                  }`}
                >
                  {i === current && (
                    <span className="absolute inset-0 origin-left rounded-full bg-aqua motion-safe:animate-dot-progress" />
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: fanned stack of the most recent real covers, newest in front */}
        {newest && (
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <a
              href={editionHref(newest.id)}
              aria-label={`Open the latest edition, Volume ${newest.volume} Issue ${pad2(newest.issue)}`}
              className="group relative isolate h-[336px] w-[244px] max-w-full sm:h-[396px] sm:w-[300px]"
            >
              {thirdNewest && thirdNewest.id !== newest.id && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 z-[1] origin-bottom overflow-hidden rounded-3xl border border-slate-700/80 shadow-xl transition-transform duration-300 [transform:translate(-12px,10px)_rotate(-6deg)] sm:[transform:translate(-20px,12px)_rotate(-7deg)] sm:group-hover:[transform:translate(-26px,14px)_rotate(-8.5deg)]"
                >
                  <CoverImage src={thirdNewest.coverImage} alt="" label="" className="absolute inset-0 h-full w-full brightness-[0.55]" />
                </span>
              )}
              {secondNewest && secondNewest.id !== newest.id && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 z-[2] origin-bottom overflow-hidden rounded-3xl border border-aqua/40 shadow-xl transition-transform duration-300 [transform:translate(12px,10px)_rotate(6deg)] sm:[transform:translate(20px,12px)_rotate(7deg)] sm:group-hover:[transform:translate(26px,14px)_rotate(8.5deg)]"
                >
                  <CoverImage src={secondNewest.coverImage} alt="" label="" className="absolute inset-0 h-full w-full brightness-[0.7]" />
                </span>
              )}
              <span className="relative z-[3] flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border border-line bg-white p-5 shadow-[0_28px_60px_-16px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:-translate-y-1 sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{SITE.school.replace('School of ', '')}</span>
                  <span className="rounded-full bg-teal px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">Latest</span>
                </div>
                <div className="my-auto overflow-hidden rounded-xl">
                  <CoverImage
                    src={newest.coverImage}
                    alt={`Anuranan Vol ${newest.volume} · Issue ${pad2(newest.issue)} cover`}
                    label={`Vol ${newest.volume} · Issue ${pad2(newest.issue)}`}
                    priority
                    className="aspect-[3/4] w-full"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-line pt-3 text-[11px] font-semibold">
                  <span className="text-navy">Vol. {newest.volume} &bull; Issue {pad2(newest.issue)}</span>
                  <span className="text-teal">{newest.month} {newest.year}</span>
                </div>
              </span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
