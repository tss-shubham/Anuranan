import { Mail, MapPin } from 'lucide-react';
import { SITE } from '../data/siteConfig';

const ICONS = {
  youtube: {
    label: 'YouTube',
    d: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  },
  linkedin: {
    label: 'LinkedIn',
    d: 'M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z',
  },
  instagram: {
    label: 'Instagram',
    d: 'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z',
  },
} as const;

export function Footer() {
  const socials = (Object.keys(ICONS) as (keyof typeof ICONS)[]).filter((k) => SITE.social[k]);

  return (
    <footer className="border-t border-line bg-white text-ink">
      <div className="mx-auto max-w-7xl px-6 py-14 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <img src="/anuranan-logo.png" alt={SITE.name} className="mb-3 h-7 w-auto object-contain" />
            <p className="mb-3 max-w-sm text-sm leading-relaxed text-muted">
              {SITE.tagline}. Dedicated to publishing undergraduate and postgraduate academic research, technological
              prototypes, and creative scientific inquiry.
            </p>
            {SITE.issn && <p className="text-sm text-muted">ISSN: {SITE.issn}</p>}
          </div>

          <div className="md:col-span-5">
            <img src="/tnu-logo.png" alt={SITE.university} className="mb-3 h-12 w-auto object-contain" />
            <address className="space-y-2 text-sm not-italic text-muted">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-aqua" aria-hidden="true" />
                <span>{SITE.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-aqua" aria-hidden="true" />
                <a href={`mailto:${SITE.email}`} className="hover:text-teal hover:underline">
                  {SITE.email}
                </a>
              </p>
            </address>
          </div>

          {socials.length > 0 && (
            <div className="md:col-span-3 md:text-right">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-navy">Connect with us</p>
              <div className="flex gap-3 md:justify-end">
                {socials.map((k) => (
                  <a
                    key={k}
                    href={SITE.social[k]}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={ICONS[k].label}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-mint text-teal transition-colors hover:bg-teal hover:text-white"
                  >
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d={ICONS[k].d} />
                    </svg>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-line bg-surface py-4">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 text-xs text-muted sm:flex-row sm:px-8 lg:px-12">
          <p>
            © {new Date().getFullYear()} {SITE.name} | {SITE.university}. All rights reserved.
          </p>
          <nav aria-label="Footer" className="flex items-center gap-6 font-medium">
            <a href="#home" className="hover:text-teal">Home</a>
            <a href="#about" className="hover:text-teal">About</a>
            <a href="#editions" className="hover:text-teal">Editions</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
