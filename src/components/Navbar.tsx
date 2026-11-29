import { useEffect, useState } from 'react';
import { ChevronRight, Menu, X } from 'lucide-react';
import { SITE } from '../data/siteConfig';

interface NavbarProps {
  activeSection: string;
  isReaderOpen: boolean;
}

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'editions', label: 'Editions' },
];

export function Navbar({ activeSection, isReaderOpen }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu with the Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 shadow-[0_2px_12px_rgba(16,43,63,0.04)] backdrop-blur-md">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
        {/* University logo */}
        <a href="#home" aria-label={`${SITE.university} - go to home page`} className="shrink-0 justify-self-start">
          <img src="/tnu-logo.png" alt={SITE.university} className="h-9 w-auto object-contain sm:h-12 lg:h-14" />
        </a>

        {/* Magazine branding. The tagline is hidden on small phones so nothing overlaps. */}
        <a href="#home" aria-label={`${SITE.name} home`} className="min-w-0 justify-self-center text-center">
          <img src="/anuranan-logo.png" alt={SITE.name} className="mx-auto h-5 w-auto object-contain sm:h-7 lg:h-8" />
          <span className="mt-1 hidden text-[11px] font-medium tracking-wide text-muted md:block">{SITE.tagline}</span>
        </a>

        <div className="flex items-center justify-self-end">
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {LINKS.map((link) => {
              const active = !isReaderOpen && activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    active ? 'bg-mint font-semibold text-teal' : 'text-ink hover:bg-mint/60 hover:text-navy'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            {isReaderOpen && (
              <a
                href="#editions"
                className="ml-2 rounded-full bg-navy px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal"
              >
                Back to archive
              </a>
            )}
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-navy hover:bg-mint lg:hidden"
          >
            {menuOpen ? <X className="h-6 w-6 text-teal" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="animate-fade-in border-t border-line bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden"
        >
          <p className="mb-2 border-b border-line pb-3 text-center text-xs text-muted">{SITE.tagline}</p>
          {LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={() => setMenuOpen(false)}
              className="flex min-h-12 items-center justify-between rounded-lg px-3 text-sm font-medium text-ink hover:bg-mint hover:text-teal"
            >
              {link.label}
              <ChevronRight className="h-4 w-4 text-muted" aria-hidden="true" />
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
