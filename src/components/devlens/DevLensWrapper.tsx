'use client';

import { DevLensProvider } from '@/lib/devlens/context';
import TourOverlay from './TourOverlay';

export default function DevLensWrapper({ children }: { children: React.ReactNode }) {
  return (
    <DevLensProvider>
      {children}
      <TourOverlay />
    </DevLensProvider>
  );
}
