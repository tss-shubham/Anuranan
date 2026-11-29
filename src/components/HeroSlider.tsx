import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { CAMPUS_SLIDES } from '../data/magazineData';
import { SITE } from '../data/siteConfig';

const AUTO_MS = 6000;

export function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = CAMPUS_SLIDES.length;

  const go = (i: number) => setCurrent((i + count) % count);

  // Auto-advance, but not while hovered/focused, or when the device asks for reduced motion
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setCurrent((c) => (c + 1) % count), AUTO_MS);
    return () => clearInterval(t);
  }, [paused, count]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Campus photos"
      className="relative h-[520px] w-full select-none overflow-hidden bg-navy sm:h-[580px] lg:h-[640px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(current + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {CAMPUS_SLIDES.map((slide, i) => (
        <div
          key={slide.id}
          aria-hidden={i !== current}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            i === current ? 'z-0 opacity-100' : 'z-0 opacity-0'
          }`}
        >
          <img
            src={slide.image}
            alt={slide.alt}
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy/90 via-navy/70 to-navy/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-transparent to-navy/30" />
        </div>
      ))}

      {/* Soft glow accents sit above the photos but below the text */}
      <div className="pointer-events-none absolute left-10 top-12 z-10 h-44 w-44 rounded-full bg-aqua/15 blur-3xl motion-safe:animate-pulse-glow" />
      <div className="pointer-events-none absolute bottom-16 right-16 z-10 h-56 w-56 rounded-full bg-teal/20 blur-3xl motion-safe:animate-float-reverse" />

      <div className="relative z-20 mx-auto flex h-full max-w-7xl items-center px-6 sm:px-8 lg:px-12">
        <div className="max-w-xl py-8">
          <h1 className="text-4xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            ANURANAN
          </h1>
          <div className="mb-5 mt-3 h-1.5 w-16 rounded-full bg-aqua" aria-hidden="true" />
          <p className="mb-8 text-lg font-medium leading-relaxed text-white/90 sm:text-xl">
            An E-Magazine of Science,
            <br className="hidden sm:inline" /> Engineering &amp; Technology
          </p>
          <a
            href="#editions"
            className="group inline-flex min-h-12 items-center gap-3 rounded-md bg-aqua px-7 py-3 text-sm font-semibold text-navy shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-xl sm:text-base"
          >
            Explore editions
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Slide controls, kept clear of the stats card that overlaps the bottom edge */}
      <div className="absolute bottom-20 right-4 z-30 flex items-center gap-3 sm:right-8 lg:right-12">
        <div className="flex items-center gap-2" role="group" aria-label="Choose slide">
          {CAMPUS_SLIDES.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show photo ${i + 1} of ${count}`}
              aria-current={i === current}
              className="flex h-6 w-6 items-center justify-center"
            >
              <span
                className={`block h-2.5 rounded-full transition-all ${i === current ? 'w-7 bg-aqua' : 'w-2.5 bg-white/60'}`}
              />
            </button>
          ))}
        </div>
        <div className="hidden items-center gap-1.5 sm:flex">
          <button
            type="button"
            onClick={() => go(current - 1)}
            aria-label="Previous photo"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/30"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => go(current + 1)}
            aria-label="Next photo"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur hover:bg-white/30"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
      <span className="sr-only">{SITE.name} campus photo slideshow</span>
    </section>
  );
}
