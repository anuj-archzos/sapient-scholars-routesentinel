'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

interface DevLensContextType {
  enabled: boolean;
  toggle: () => void;
  activeEntry: string | null;
  setActiveEntry: (id: string | null) => void;
}

const DevLensContext = createContext<DevLensContextType>({
  enabled: false,
  toggle: () => {},
  activeEntry: null,
  setActiveEntry: () => {},
});

export function DevLensProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [activeEntry, setActiveEntry] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('devlens_enabled');
    if (stored === 'true') setEnabled(true);
  }, []);

  const toggle = () => {
    setEnabled(prev => {
      const next = !prev;
      localStorage.setItem('devlens_enabled', String(next));
      if (!next) setActiveEntry(null);
      return next;
    });
  };

  return (
    <DevLensContext.Provider value={{ enabled, toggle, activeEntry, setActiveEntry }}>
      {children}
    </DevLensContext.Provider>
  );
}

export function useDevLens() {
  return useContext(DevLensContext);
}
