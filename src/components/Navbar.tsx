import { useEffect, useState } from 'react';
import { ChevronRight, Menu, Search, X } from 'lucide-react';
import { SITE } from '../data/siteConfig';
import { LATEST_EDITION } from '../data/magazineData';
import { editionHref } from '../hooks/useHashRoute';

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
  const latestHref = LATEST_EDITION ? editionHref(LATEST_EDITION.id) : '#editions';

  // Close the mobile menu with the Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const jumpToSearch = () => {
    document.getElementById('editions')?.scrollIntoView({ behavior: 'smooth' });
    window.setTimeout(() => document.getElementById('edition-search')?.focus(), 450);
  };

  return (
    <header className="sticky top-0 z-50 h-16 border-b border-line bg-white/90 shadow-[0_2px_12px_rgba(16,43,63,0.04)] backdrop-blur-md sm:h-20">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
        {/* Left: university + magazine lockup */}
        <div className="flex min-w-0 shrink items-center gap-2 sm:gap-4">
          <a href="#home" aria-label={`${SITE.university} home`} className="shrink-0">
            <img src="/tnu-logo.png" alt={SITE.university} className="h-8 w-auto object-contain sm:h-10" />
          </a>
          <span className="h-7 w-px shrink-0 bg-line" aria-hidden="true" />
          <a href="#home" aria-label={`${SITE.name} home`} className="flex min-w-0 flex-col justify-center">
            <img src="/anuranan-logo.png" alt={SITE.name} className="h-5 w-auto object-contain sm:h-6" />
            <span className="mt-0.5 hidden truncate text-[10px] font-medium tracking-wide text-muted min-[480px]:block">
              {SITE.tagline}
            </span>
          </a>
        </div>

        {/* Center: pill nav, desktop only */}
        <nav
          aria-label="Primary"
          className="hidden shrink-0 items-center gap-1 rounded-full border border-line bg-mint/60 p-1 lg:flex"
        >
          {LINKS.map((link) => {
            const active = !isReaderOpen && activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                aria-current={active ? 'page' : undefined}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                  active ? 'bg-white text-navy shadow-sm' : 'text-muted hover:text-navy'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          {isReaderOpen && (
            <a href="#editions" className="ml-1 rounded-full bg-navy px-4 py-1.5 text-xs font-semibold text-white hover:bg-teal">
              Back to archive
            </a>
          )}
        </nav>

        {/* Right: search, CTA, mobile toggle */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={jumpToSearch}
            aria-label="Search editions"
            title="Search editions"
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-muted transition-colors hover:border-aqua hover:bg-mint hover:text-navy sm:inline-flex"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <a
            href={latestHref}
            className="inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-navy px-3 text-[11px] font-semibold text-white shadow-sm transition-colors hover:bg-teal sm:px-4 sm:text-xs"
          >
            Latest Issue
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-navy lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5 text-teal" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="animate-fade-in absolute inset-x-0 top-full border-t border-line bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden"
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
