import { useEffect, useState } from 'react';

export type Route = { name: 'home' } | { name: 'edition'; id: string };

const parse = (hash: string): Route => {
  const m = hash.match(/^#\/edition\/([\w-]+)/);
  return m ? { name: 'edition', id: m[1] } : { name: 'home' };
};

/**
 * Tiny hash router. Using the URL hash means the browser Back button works,
 * a refresh keeps the reader open, and each edition has its own shareable link
 * (example: yoursite.com/#/edition/vol-6-iss-1). It also works on any static host.
 */
export function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash);

  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return { route: parse(hash), hash };
}

export const editionHref = (id: string) => `#/edition/${id}`;
