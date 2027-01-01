import { Mail, MapPin } from 'lucide-react';
import { SITE } from '../data/siteConfig';

const ICONS = {
  facebook: {
    label: 'Facebook',
    d: 'M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z',
  },
  x: {
    label: 'X (Twitter)',
    d: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
  whatsapp: {
    label: 'WhatsApp',
    d: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z',
  },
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

/** The order the icons appear in. */
const ORDER = ['instagram', 'facebook', 'x', 'linkedin', 'youtube', 'whatsapp'] as const;

/** Only real web addresses become links, so a typo or a "javascript:" value can never turn into a clickable link. */
const isWebUrl = (v: string | undefined): v is string => !!v && /^https?:\/\/\S+$/i.test(v.trim());

/** `linkBase` is "/" when the footer is shown on another page (the admin pages), so the section links lead back to the home page. */
export function Footer({ linkBase = '' }: { linkBase?: string }) {
  const socials = ORDER.filter((k) => isWebUrl(SITE.social[k]));

  return (
    <footer className="border-t border-line bg-navy text-white/80">
      <div className="mx-auto max-w-7xl px-6 py-12 sm:px-8 sm:py-14 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-12">
          {/* Brand + address */}
          <div className="space-y-4 md:col-span-7">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href="https://www.tnu.in/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${SITE.university} website (opens in a new tab)`}
                title={`${SITE.university} (tnu.in)`}
                className="shrink-0 rounded-lg transition-opacity hover:opacity-85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aqua"
              >
                <img src="/tnu-logo.png" alt={SITE.university} className="h-10 w-auto rounded-lg bg-white px-2 py-1.5 object-contain" />
              </a>
              <span className="hidden h-8 w-px bg-white/15 sm:block" aria-hidden="true" />
              <img src="/anuranan-logo.png" alt={SITE.name} className="h-10 w-auto rounded-lg bg-white px-3 py-2 object-contain" />
            </div>
            <p className="max-w-md text-xs leading-relaxed text-white/60 sm:text-sm">
              {SITE.tagline}. Dedicated to publishing undergraduate and postgraduate academic research, technological
              prototypes, and creative scientific inquiry at {SITE.university}.
            </p>
            {SITE.issn && <p className="text-xs text-white/50 sm:text-sm">ISSN: {SITE.issn}</p>}

            {(SITE.address || SITE.email) && (
              <address className="space-y-2 pt-1 text-xs not-italic text-white/60 sm:text-sm">
                {SITE.address && (
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-aqua" aria-hidden="true" />
                    <span>{SITE.address}</span>
                  </p>
                )}
                {SITE.email && (
                  <p className="flex items-center gap-2">
                    <Mail className="h-4 w-4 shrink-0 text-aqua" aria-hidden="true" />
                    <a href={`mailto:${SITE.email}`} className="hover:text-white hover:underline">{SITE.email}</a>
                  </p>
                )}
              </address>
            )}

            {socials.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {socials.map((k) => (
                  <a
                    key={k}
                    href={SITE.social[k].trim()}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${SITE.name} on ${ICONS[k].label}`}
                    title={ICONS[k].label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 transition-colors hover:border-aqua/50 hover:bg-aqua/15 hover:text-aqua"
                  >
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d={ICONS[k].d} />
                    </svg>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-6 text-xs sm:text-sm md:col-span-5">
            <div className="space-y-2.5">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-aqua/90">Navigation</h4>
              <ul className="space-y-2 text-white/60">
                <li><a href={`${linkBase}#home`} className="transition-colors hover:text-white">Home</a></li>
                <li><a href={`${linkBase}#about`} className="transition-colors hover:text-white">About {SITE.name}</a></li>
                <li><a href={`${linkBase}#editions`} className="transition-colors hover:text-white">Digital Archive</a></li>
              </ul>
            </div>
            <div className="space-y-2.5">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-aqua/90">University</h4>
              <ul className="space-y-2 text-white/60">
                <li><a href="https://www.tnu.in/" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">{SITE.university}</a></li>
                {SITE.email && <li><a href={`mailto:${SITE.email}`} className="transition-colors hover:text-white">Editorial Desk</a></li>}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-white/50 sm:text-left">
          <span>&copy; {new Date().getFullYear()} {SITE.name} | {SITE.university}. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
