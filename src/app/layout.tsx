import type { Metadata } from 'next';
import './globals.css';
import DevLensWrapper from '@/components/devlens/DevLensWrapper';
import InspectorPanel from '@/components/devlens/InspectorPanel';
import DevLensBanner from '@/components/devlens/DevLensBanner';

export const metadata: Metadata = {
  title: 'The Schrute Logistics — Quillmont Paper Co.',
  description: 'Bears. Beets. Deliveries. Operational shipment tracking and inventory intelligence for Quillmont Paper Co. by Sapient Scholars, Team 11.',
  icons: { icon: '/assets/branding/favicon.svg' },
  openGraph: {
    title: 'The Schrute Logistics',
    description: 'Shipment tracking and inventory prediction for Quillmont Paper Co.',
    siteName: 'The Schrute Logistics',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Schrute Logistics',
    description: 'Bears. Beets. Deliveries.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <DevLensWrapper>
          {children}
          <InspectorPanel />
          <DevLensBanner />
        </DevLensWrapper>
      </body>
    </html>
  );
}
