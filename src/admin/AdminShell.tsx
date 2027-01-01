import { useEffect, useRef, type CSSProperties } from 'react';
import { ArrowLeft } from 'lucide-react';
import { SITE } from '../data/siteConfig';

/* The dark navy "stage" the admin pages sit on: a faint grid, a teal grid that lights up around the
   cursor, a soft spotlight, and a slowly drifting constellation. It is fixed to the window, so it
   stays put while long forms scroll over it. */

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rgb: string;
  alpha: number;
}

const GRID = '44px 44px';
const MAX_LINK = 130;
const MOUSE_LINK = 165;

export function AdminStage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!root || !canvas || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let curX = targetX;
    let curY = targetY;
    let pointerActive = false;
    let raf = 0;

    const makeParticles = (): Particle[] =>
      Array.from({ length: window.innerWidth < 640 ? 28 : 54 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.38,
        vy: (Math.random() - 0.5) * 0.38,
        r: Math.random() * 1.6 + 1.1,
        rgb: Math.random() > 0.45 ? '45, 212, 191' : '148, 163, 184',
        alpha: Math.random() * 0.42 + 0.22,
      }));

    const drawStatic = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.rgb}, ${p.alpha * 0.6})`;
        ctx.fill();
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particles.length === 0) particles = makeParticles();
      if (reduced) drawStatic();
    };

    const tick = () => {
      curX += (targetX - curX) * 0.11;
      curY += (targetY - curY) * 0.11;
      root.style.setProperty('--mx', `${curX.toFixed(1)}px`);
      root.style.setProperty('--my', `${curY.toFixed(1)}px`);

      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        if (pointerActive) {
          const dx = curX - p.x;
          const dy = curY - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < MOUSE_LINK && dist > 1) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(curX, curY);
            ctx.strokeStyle = `rgba(45, 212, 191, ${((1 - dist / MOUSE_LINK) * 0.34).toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
            p.x += dx * 0.0018;
            p.y += dy * 0.0018;
          }
        }

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < MAX_LINK) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(148, 163, 184, ${((1 - dist / MAX_LINK) * 0.14).toFixed(3)})`;
            ctx.lineWidth = 0.65;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.rgb}, ${p.alpha})`;
        ctx.fill();
      }
      raf = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (!reduced && raf === 0) raf = window.requestAnimationFrame(tick);
    };
    const stop = () => {
      window.cancelAnimationFrame(raf);
      raf = 0;
    };

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      pointerActive = true;
    };
    const onLeave = () => {
      pointerActive = false;
    };
    // Nothing to draw while the tab is hidden, so the animation sleeps
    const onVisibility = () => (document.hidden ? stop() : start());

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    if (!reduced) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      start();
    }
    return () => {
      stop();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const spot = 'var(--mx) var(--my)';
  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#04101C]"
      style={{ '--mx': '50vw', '--my': '35vh' } as CSSProperties}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.055) 1px, transparent 1px)',
          backgroundSize: GRID,
        }}
      />
      <div
        className="absolute inset-0 motion-reduce:hidden"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(45,212,191,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(45,212,191,0.22) 1px, transparent 1px)',
          backgroundSize: GRID,
          WebkitMaskImage: `radial-gradient(320px circle at ${spot}, #000 0%, transparent 72%)`,
          maskImage: `radial-gradient(320px circle at ${spot}, #000 0%, transparent 72%)`,
        }}
      />
      <div
        className="absolute inset-0 motion-reduce:hidden"
        style={{
          background: `radial-gradient(620px circle at ${spot}, rgba(15,118,110,0.28), rgba(4,16,28,0) 68%), radial-gradient(280px circle at ${spot}, rgba(45,212,191,0.14), rgba(4,16,28,0) 70%)`,
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

/* ---------------------------------------------------------------- header */

function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 text-white ${className}`}>
      <svg width="16" height="15" className="shrink-0 text-teal-300" viewBox="0 0 36 32" fill="currentColor" aria-hidden="true">
        <path d="M16.4 1.5L2.5 30.5h6.1l10.6-23.3L16.4 1.5z" />
        <path d="M19.8 1.5l13.7 29h-6.4l-4.1-9.1-6.2 2.4 1.8-4.5 2.5-1-3.8-8.7 2.5-8.1z" />
      </svg>
      <span className="font-extrabold leading-none tracking-[0.18em]">NURANAN</span>
    </span>
  );
}

export function AdminHeader() {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-white/[0.08] bg-[#081B2C]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a href="/" className="inline-flex min-h-11 min-w-11 shrink-0 items-center gap-2 text-xs font-semibold text-teal-300 transition-colors hover:text-teal-200 sm:text-sm">
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="max-[380px]:sr-only">Back to website</span>
        </a>

        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <a
            href="https://www.tnu.in/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Visit ${SITE.university} website (opens in a new tab)`}
            title={`${SITE.university} (tnu.in)`}
            className="inline-flex shrink-0 items-center rounded-md bg-white px-2 py-1 shadow-sm transition-opacity hover:opacity-90"
          >
            <img src="/tnu-logo.png" alt={SITE.university} className="h-6 w-auto object-contain" />
          </a>
          <span className="h-5 w-px shrink-0 bg-white/15" aria-hidden="true" />
          <a href="/" className="shrink-0" aria-label={`${SITE.name} home`}>
            <Wordmark className="text-xs sm:text-sm" />
          </a>
        </div>
      </div>
    </header>
  );
}

/* ---------------------------------------------------------------- footer */

export function AdminFooter() {
  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-[#04101C] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
          <div className="space-y-3.5 md:col-span-6">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://www.tnu.in/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${SITE.university} website (opens in a new tab)`}
                className="inline-flex items-center rounded-md bg-white px-2.5 py-1.5 transition-opacity hover:opacity-90"
              >
                <img src="/tnu-logo.png" alt={SITE.university} className="h-7 w-auto object-contain" />
              </a>
              <Wordmark className="text-sm" />
            </div>
            <p className="max-w-md text-xs leading-relaxed text-slate-400">
              {SITE.tagline} at {SITE.university}.
            </p>
            <div className="space-y-1 text-xs text-slate-400">
              {SITE.address && <p>{SITE.address}</p>}
              {SITE.email && (
                <p>
                  <a href={`mailto:${SITE.email}`} className="text-teal-300 transition-colors hover:text-teal-200">
                    {SITE.email}
                  </a>
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2.5 text-xs md:col-span-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-300">Navigation</p>
            <ul className="space-y-2 text-slate-300">
              <li><a href="/" className="transition-colors hover:text-white">Home</a></li>
              <li><a href="/#about" className="transition-colors hover:text-white">About {SITE.name}</a></li>
              <li><a href="/#editions" className="transition-colors hover:text-white">Digital Archive</a></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-xs md:col-span-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-300">University</p>
            <ul className="space-y-2 text-slate-300">
              <li><a href="https://www.tnu.in/" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">TNU Official Site</a></li>
              {SITE.email && <li><a href={`mailto:${SITE.email}`} className="transition-colors hover:text-white">Editorial Desk</a></li>}
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-white/[0.08] pt-6 text-xs text-slate-500">
          &copy; {new Date().getFullYear()} {SITE.name} | {SITE.university}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
