'use client';

import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'apocrypha-pantheon';
const MAX_SIZE = 12;

export function usePantheon() {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setSlugs(JSON.parse(stored));
    } catch { /* ignore */ }
    setReady(true);
  }, []);

  const persist = (next: string[]) => {
    setSlugs(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };

  const add = useCallback((slug: string) => {
    setSlugs(prev => {
      if (prev.includes(slug) || prev.length >= MAX_SIZE) return prev;
      const next = [...prev, slug];
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const remove = useCallback((slug: string) => {
    setSlugs(prev => {
      const next = prev.filter(s => s !== slug);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const toggle = useCallback((slug: string) => {
    setSlugs(prev => {
      const has = prev.includes(slug);
      const next = has ? prev.filter(s => s !== slug) : prev.length < MAX_SIZE ? [...prev, slug] : prev;
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const clear = useCallback(() => persist([]), []);

  const has = (slug: string) => slugs.includes(slug);
  const full = slugs.length >= MAX_SIZE;

  return { slugs, has, add, remove, toggle, clear, count: slugs.length, full, ready };
}
