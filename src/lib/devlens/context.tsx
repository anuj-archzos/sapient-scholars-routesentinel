'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { TOURS } from './tours';

interface DevLensContextType {
  enabled: boolean;
  toggle: () => void;
  activeEntry: string | null;
  setActiveEntry: (id: string | null) => void;
  tourMode: 'cp1' | 'cp2' | 'cp3' | 'cp4' | 'platform' | null;
  tourStep: number;
  startTour: (mode: 'cp1' | 'cp2' | 'cp3' | 'cp4' | 'platform', startStepId?: string) => void;
  nextTourStep: () => void;
  prevTourStep: () => void;
  endTour: () => void;
}

const DevLensContext = createContext<DevLensContextType>({
  enabled: false,
  toggle: () => {},
  activeEntry: null,
  setActiveEntry: () => {},
  tourMode: null,
  tourStep: 0,
  startTour: (_mode, _startStepId?) => {},
  nextTourStep: () => {},
  prevTourStep: () => {},
  endTour: () => {},
});

export function DevLensProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false);
  const [activeEntry, setActiveEntry] = useState<string | null>(null);
  const [tourMode, setTourMode] = useState<'cp1' | 'cp2' | 'cp3' | 'cp4' | 'platform' | null>(null);
  const [tourStep, setTourStep] = useState(0);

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

  const startTour = useCallback((mode: 'cp1' | 'cp2' | 'cp3' | 'cp4' | 'platform', startStepId?: string) => {
    setTourMode(mode);
    if (startStepId) {
      const idx = TOURS[mode].steps.findIndex(s => s.id === startStepId);
      setTourStep(idx >= 0 ? idx : 0);
    } else {
      setTourStep(0);
    }
    setActiveEntry(null);
  }, []);

  const nextTourStep = useCallback(() => {
    if (!tourMode) return;
    const total = TOURS[tourMode].steps.length;
    if (tourStep >= total - 1) {
      setTourMode(null);
      setTourStep(0);
    } else {
      setTourStep(s => s + 1);
    }
  }, [tourMode, tourStep]);

  const prevTourStep = useCallback(() => {
    setTourStep(s => Math.max(0, s - 1));
  }, []);

  const endTour = useCallback(() => {
    setTourMode(null);
    setTourStep(0);
  }, []);

  return (
    <DevLensContext.Provider value={{
      enabled, toggle, activeEntry, setActiveEntry,
      tourMode, tourStep, startTour, nextTourStep, prevTourStep, endTour,
    }}>
      {children}
    </DevLensContext.Provider>
  );
}

export function useDevLens() {
  return useContext(DevLensContext);
}
