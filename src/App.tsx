import { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSlider } from './components/HeroSlider';
import { StatsBand } from './components/StatsBand';
import { AboutSection } from './components/AboutSection';
import { EditionsArchive } from './components/EditionsArchive';
import { MagazineReader } from './components/MagazineReader';
import { Footer } from './components/Footer';
import { editionTitle, findEdition } from './data/magazineData';
import { useHashRoute } from './hooks/useHashRoute';

const SECTIONS = ['home', 'about', 'editions'];
const BASE_TITLE = 'Anuranan | The Neotia University e-Magazine';

export default function App() {
  const { route, hash } = useHashRoute();
  const [activeSection, setActiveSection] = useState('home');

  const edition = route.name === 'edition' ? findEdition(route.id) : undefined;
  const isReader = route.name === 'edition';

  // Page title follows the current view
  useEffect(() => {
    document.title = edition ? `${editionTitle(edition)} | Anuranan` : BASE_TITLE;
  }, [edition]);

  // Move to the right place whenever the view changes
  useEffect(() => {
    if (isReader) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const id = hash.replace('#', '');
    if (!SECTIONS.includes(id)) return;
    // Wait one frame so a section that was just re-mounted exists in the DOM
    const frame = requestAnimationFrame(() => {
      if (id === 'home') window.scrollTo({ top: 0 });
      else document.getElementById(id)?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, isReader]);

  // Highlight the navbar link of the section currently in view
  useEffect(() => {
    if (isReader) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => entry.isIntersecting && setActiveSection(entry.target.id));
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [isReader]);

  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-ink">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
          document.getElementById('main')?.scrollIntoView();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-navy focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      <Navbar activeSection={activeSection} isReaderOpen={isReader} />

      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {isReader ? (
          edition ? (
            <MagazineReader edition={edition} />
          ) : (
            <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-24 text-center">
              <h1 className="text-2xl font-bold text-navy">Edition not found</h1>
              <p className="mt-2 text-sm text-muted">This link does not match any published edition.</p>
              <a href="#editions" className="mt-6 min-h-11 rounded-lg bg-teal px-5 py-3 text-sm font-semibold text-white hover:bg-navy">
                Browse all editions
              </a>
            </div>
          )
        ) : (
          <>
            <div id="home">
              <HeroSlider />
            </div>
            <StatsBand />
            <AboutSection />
            <EditionsArchive />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
