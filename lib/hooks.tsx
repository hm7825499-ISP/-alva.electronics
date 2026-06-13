'use client';

import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';

/** True only after the component has mounted on the client. */
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

/** Applies the persisted theme to <html> as a class. */
export function ThemeApplier() {
  const theme = useStore((s) => s.theme);
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);
  return null;
}
