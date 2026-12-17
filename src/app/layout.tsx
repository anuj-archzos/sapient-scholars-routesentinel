import type { Metadata } from 'next';
import './globals.css';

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
      <body>{children}</body>
    </html>
  );
}
