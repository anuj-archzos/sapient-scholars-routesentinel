import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RouteSentinel — The Schrute Logistics',
  description: 'Bears. Beets. Deliveries. — The Schrute Logistics, Team 11',
  icons: { icon: '/assets/branding/favicon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
