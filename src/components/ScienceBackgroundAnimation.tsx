/** Purely decorative. Hidden from screen readers and from users who prefer reduced motion. */
export function ScienceBackgroundAnimation() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden">
      {/* Atom */}
      <div className="absolute right-6 top-8 h-48 w-48 opacity-25 motion-safe:animate-spin-slow sm:right-20">
        <svg viewBox="0 0 200 200" className="h-full w-full text-teal">
          <circle cx="100" cy="100" r="4" fill="#27C6B7" />
          {[30, 90, 150].map((deg) => (
            <ellipse
              key={deg}
              cx="100"
              cy="100"
              rx="70"
              ry="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="3 3"
              transform={`rotate(${deg} 100 100)`}
            />
          ))}
          <circle cx="160" cy="100" r="2.5" fill="#27C6B7" />
          <circle cx="100" cy="35" r="2.5" fill="#087F78" />
        </svg>
      </div>

      {/* Equations */}
      <div className="absolute left-[15%] top-20 hidden font-mono text-[11px] text-teal opacity-20 motion-safe:animate-float-slow md:block">
        e^(iπ) + 1 = 0
      </div>
      <div className="absolute bottom-24 right-[18%] hidden font-mono text-[11px] text-navy opacity-20 motion-safe:animate-float-reverse md:block">
        ∇ × B = μ₀J + μ₀ε₀(∂E/∂t)
      </div>
      <div className="absolute left-8 top-1/2 hidden font-mono text-[11px] text-aqua opacity-20 motion-safe:animate-float-slow sm:block">
        E² = (pc)² + (m₀c²)²
      </div>
      <div className="absolute right-1/4 top-1/3 hidden font-mono text-[11px] text-teal opacity-15 motion-safe:animate-float-reverse lg:block">
        Δx · Δp ≥ ℏ/2
      </div>

      {/* "ANURANAN" in 8-bit ASCII: A N U / R A N / A N */}
      <div className="absolute bottom-16 left-14 hidden font-mono text-[10px] leading-relaxed text-teal opacity-20 motion-safe:animate-float-slow lg:block">
        <div>01000001 01001110 01010101</div>
        <div>01010010 01000001 01001110</div>
        <div>01000001 01001110</div>
        <div className="text-[9px] text-aqua">λ = h / p • f(x) = Σ aₙxⁿ</div>
      </div>

      {/* Waveform */}
      <div className="absolute -right-4 bottom-6 h-32 w-52 opacity-25 motion-safe:animate-float-reverse">
        <svg viewBox="0 0 200 120" className="h-full w-full text-teal">
          <path d="M 0,60 Q 25,20 50,60 T 100,60 T 150,60 T 200,60" fill="none" stroke="#27C6B7" strokeWidth="1.2" strokeDasharray="2 2" />
          <polyline points="20,20 60,20 80,45 130,45" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="130" cy="45" r="2.5" fill="currentColor" />
          <polyline points="90,95 140,95 160,75 190,75" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="90" cy="95" r="2.5" fill="#27C6B7" />
        </svg>
      </div>

      {/* Constellation */}
      <div className="absolute left-10 top-12 hidden h-28 w-36 opacity-20 motion-safe:animate-float-reverse sm:block">
        <svg viewBox="0 0 140 100" className="h-full w-full text-aqua">
          <circle cx="20" cy="30" r="2.5" fill="currentColor" />
          <circle cx="65" cy="15" r="2" fill="currentColor" />
          <circle cx="115" cy="50" r="3" fill="#087F78" />
          <circle cx="50" cy="80" r="2" fill="currentColor" />
          <line x1="20" y1="30" x2="65" y2="15" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 3" />
          <line x1="65" y1="15" x2="115" y2="50" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 3" />
          <line x1="20" y1="30" x2="50" y2="80" stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 3" />
        </svg>
      </div>
    </div>
  );
}
