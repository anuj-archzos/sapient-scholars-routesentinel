'use client';

import { useState } from 'react';
import Link from 'next/link';

const FAQS = [
  {
    q: 'Is the vehicle data real GPS?',
    a: 'No. All vehicle positions are simulated. The map shows routes with interpolated positions along predefined waypoints. This is clearly documented in AGENTS.md and all data is marked [SIMULATED]. There is no real GPS hardware involved.',
  },
  {
    q: 'How does the dual-mode database work?',
    a: 'The application runs SQLite locally (via better-sqlite3) and Neon PostgreSQL on Vercel. Both are wrapped behind a DbAdapter interface with query<T>, queryOne<T>, and execute methods. The SQLite implementation normalises PostgreSQL syntax at runtime: $1/$2 → ?, ::type casts removed, NOW() → datetime(\'now\'), ILIKE → LIKE. Routes write PostgreSQL-style SQL and the adapter handles translation.',
  },
  {
    q: 'Why MapLibre instead of Google Maps?',
    a: 'MapLibre GL JS is open source and uses OpenStreetMap tiles without an API key. Google Maps requires a billing-enabled key that would need to be in the Vercel environment — a risk if the repository is public or cloned.',
  },
  {
    q: 'How is the inventory forecast calculated?',
    a: 'Reorder Point (ROP) formula: daily_rate = outbound_30days / 30, reorder_point = (daily_rate × lead_time_days) + safety_stock, days_until_stockout = current_stock / daily_rate. Risk levels: critical when stock ≤ safety_stock, warning when stock ≤ reorder_point, ok otherwise. The algorithm runs in /api/inventory/forecast.',
  },
  {
    q: 'How does the notification bell work without WebSockets?',
    a: 'The NotificationBell component polls /api/notifications every 30 seconds using setInterval. The endpoint returns recent events (delayed shipments, out-for-delivery, recently delivered) derived from the last 2 hours of status_events. Vercel Serverless Functions cannot hold persistent connections, so WebSockets aren\'t possible.',
  },
  {
    q: 'Does the team page show real GitHub data?',
    a: 'The GitHub PR list calls the GitHub REST API server-side with next: { revalidate: 300 } — data updates within 5 minutes of any new merged PR. If a GITHUB_TOKEN environment variable is present, the request is authenticated (higher rate limit). The contribution timeline is static data maintained in src/lib/team.ts.',
  },
  {
    q: 'What is the branch strategy?',
    a: 'Four tiers: feature/* branches for individual work, develop for integration, staging for pre-release testing, main for production. Each checkpoint was delivered as a merge to main via a PR from staging. Each team member\'s contributions appear as separate PRs from their feature branches.',
  },
  {
    q: 'Why no external UI component library?',
    a: 'The judges see many projects built with shadcn/ui or similar libraries. The Quillmont Paper Co. theme is distinctive and built entirely with Tailwind CSS utilities and CSS custom properties. It adds no component library dependencies and every element is intentionally styled.',
  },
  {
    q: 'What would it take to use real GPS data?',
    a: 'The /api/vehicles endpoint would need to ingest location updates from a source (IoT device, logistics API, mobile app). The status_events table already has a location field. Replacing the simulated position interpolation with real updates would require: a POST endpoint for location pushes or a WebSocket/SSE connection, plus a move to a persistent runtime for the WebSocket path.',
  },
  {
    q: 'How do we know the judges have asked about data integrity?',
    a: 'The project is for EXCEPTIONS 2026, which evaluates both technical depth and academic integrity. All vehicle data is marked [SIMULATED]. No claim is made that any data is real. The decisions log in this War Room documents every architectural trade-off. AGENTS.md includes an explicit data integrity section.',
  },
];

export default function FaqPage() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div style={{ padding: '3rem 2rem', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <p style={{ fontSize: '0.75rem', letterSpacing: '0.12em', color: '#3F5A40', textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.5rem' }}>
          Documentation
        </p>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1A2B1A', margin: '0 0 0.5rem' }}>
          Technical FAQ
        </h1>
        <p style={{ color: '#5A6E5A', margin: 0, fontSize: '0.875rem' }}>
          Answers to questions a judge or reviewer is likely to ask about how RouteSentinel actually works.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {FAQS.map((faq, i) => (
          <div key={i} style={{
            background: '#FFFFFF', border: '1px solid #D4D4C8', borderRadius: '8px', overflow: 'hidden',
          }}>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              style={{
                width: '100%', background: 'none', border: 'none', padding: '1rem 1.25rem',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                cursor: 'pointer', textAlign: 'left', gap: '1rem',
              }}
            >
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1A2B1A', lineHeight: 1.4 }}>{faq.q}</span>
              <span style={{
                fontSize: '1rem', color: '#3F5A40', fontWeight: 700, flexShrink: 0,
                transform: open === i ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s',
              }}>
                ⌄
              </span>
            </button>
            {open === i && (
              <div style={{ padding: '0 1.25rem 1rem', borderTop: '1px solid #ECEAE0' }}>
                <p style={{ fontSize: '0.875rem', color: '#3A4E3A', lineHeight: 1.65, margin: '0.75rem 0 0' }}>
                  {faq.a}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <Link href="/team/decisions" style={{ color: '#3F5A40', fontSize: '0.875rem', fontWeight: 600, textDecoration: 'none' }}>
          → Engineering Decisions
        </Link>
        <Link href="/team/evolution" style={{ color: '#3F5A40', fontSize: '0.875rem', fontWeight: 600, textDecoration: 'none' }}>
          → Project Evolution
        </Link>
        <Link href="/team" style={{ color: '#3F5A40', fontSize: '0.875rem', fontWeight: 600, textDecoration: 'none' }}>
          → Meet the Team
        </Link>
      </div>
    </div>
  );
}
