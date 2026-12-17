'use client';

import { DevLensProvider } from '@/lib/devlens/context';

export default function DevLensWrapper({ children }: { children: React.ReactNode }) {
  return <DevLensProvider>{children}</DevLensProvider>;
}
