import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RouteSentinel — Quillmont Paper Co.',
  description: 'Intelligent Shipment Operations — SAPIENT SCHOLARS Team 11',
  icons: { icon: '/assets/branding/favicon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
