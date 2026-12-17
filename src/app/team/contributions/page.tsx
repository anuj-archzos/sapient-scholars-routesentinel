'use client';

import { useState } from 'react';
import { TEAM_MEMBERS } from '@/lib/team';

const TIMELINE_EVENTS = [
  { date: 'Nov 2025', member: 'anuj', label: 'Project bootstrapped', detail: 'Next.js 15 + TypeScript + Tailwind setup. SQLite schema: vehicles, shipments, status_events, routes. Initial API routes.' },
  { date: 'Nov 2025', member: 'chetana', label: 'ShipmentTimeline component', detail: 'Vertical event timeline with coloured status dots, timestamps and location display. ARCHITECTURE.md drafted with first Mermaid diagram.' },
  { date: 'Nov 2025', member: 'arpitha', label: 'Analytics API + KpiCard', detail: '/api/analytics endpoint aggregating status breakdowns, delivery rates, priority distributions. KpiCard.tsx and RecentActivity.tsx components.' },
  { date: 'Nov 2025', member: 'bhavana', label: 'SearchFilterBar + Notifications', detail: 'Text search with live result count, status filter chips. NotificationBell with 30-second polling and unread badge. /api/notifications endpoint.' },
  { date: 'Nov 2025', member: 'anuj', label: 'Quillmont office theme', detail: 'CSS design token system, 7-section office navigation, paper background. Fully responsive layout (desktop + mobile). DEPLOYMENT.md and vercel.json.' },
  { date: 'Nov 2025', member: 'chetana', label: 'Architecture documentation complete', detail: 'All 5 Mermaid diagrams: system overview, DB ERD, request sequence, component tree, deployment topology. README.md story-driven redesign.' },
  { date: 'Dec 2025', member: 'anuj', label: 'Neon PostgreSQL integration', detail: 'Dual-mode DB adapter. @neondatabase/serverless wired up. Fixed breaking API change (sql() → sql.query()). DATABASE_URL set via Vercel CLI for all environments.' },
  { date: 'Dec 2025', member: 'chetana', label: 'Inventory schema + seed data', detail: '3 new tables: inventory_products, inventory_movements, restock_recommendations. 8 Quillmont SKUs and 19 movement records. Schema init for SQLite and Neon.' },
  { date: 'Dec 2025', member: 'arpitha', label: 'Forecasting API (all 6 routes)', detail: 'Reorder Point algorithm. /api/inventory, /api/inventory/forecast, /api/inventory/restock, /api/inventory/restock/[id], /api/inventory/movements, /api/inventory/[id].' },
  { date: 'Dec 2025', member: 'bhavana', label: 'Stockroom UI (5-tab dashboard)', detail: 'StockroomSection.tsx — Overview, Products, Forecast, Recommendations, Movement History. ProductCard.tsx, ForecastRow.tsx, StockAdjustModal.tsx. Dashboard integration as eighth nav section.' },
  { date: 'Dec 2025', member: 'anuj', label: 'War Room team pages', detail: 'GitHub API client, team data, 4 SVG avatars, 6 team routes. Live PR data with 5-minute ISR. GitHub Actions revalidation workflow.' },
];

const MEMBER_COLOR: Record<string, string> = {
  anuj: '#3F5A40',
  arpitha: '#4A7FA5',
  chetana: '#7A6FA5',
  bhavana: '#5E7D5A',
};

const MEMBER_NAME: Record<string, string> = {
  anuj: 'Anuj',
  arpitha: 'Arpitha',
  chetana: 'Chetana',
  bhavana: 'Bhavana',
};

export default function ContributionsPage() {
  const [filter, setFilter] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [visibleCount, setVisibleCount] = useState(3);

  const filtered = filter ? TIMELINE_EVENTS.filter(e => e.member === filter) : TIMELINE_EVENTS;

  const handlePlay = () => {
    if (playing) { setPlaying(false); return; }
    setPlaying(true);
    setVisibleCount(1);
    let count = 1;
    const interval = setInterval(() => {
      count += 1;
      setVisibleCount(count);
      if (count >= filtered.length) {
        clearInterval(interval);
        setPlaying(false);
      }
    }, 900);
  };

  return (
    <div style={{ padding: '3rem 2rem', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <p style={{ fontSize: '0.75rem', letterSpacing: '0.12em', color: '#3F5A40', textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.5rem' }}>
          Project Timeline
        </p>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1A2B1A', margin: '0 0 0.5rem' }}>
          Contribution History
        </h1>
        <p style={{ color: '#5A6E5A', margin: 0, fontSize: '0.875rem' }}>
          Every major contribution, in order. Play through the build sequence or filter by team member.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2rem', alignItems: 'center' }}>
        <button onClick={handlePlay} style={{
          padding: '0.4rem 1rem', borderRadius: '20px', border: 'none', cursor: 'pointer',
          background: '#3F5A40', color: '#FFF', fontWeight: 600, fontSize: '0.8125rem',
        }}>
          {playing ? '⏸ Pause' : '▶ Play Build'}
        </button>
        <button onClick={() => { setFilter(null); setVisibleCount(TIMELINE_EVENTS.length); }} style={{
          padding: '0.4rem 0.75rem', borderRadius: '20px', border: '1px solid #D4D4C8', cursor: 'pointer',
          background: filter === null ? '#3F5A40' : '#FFF', color: filter === null ? '#FFF' : '#3A4E3A', fontSize: '0.8rem', fontWeight: 500,
        }}>
          All
        </button>
        {TEAM_MEMBERS.map(m => (
          <button key={m.slug} onClick={() => { setFilter(m.slug === filter ? null : m.slug); setVisibleCount(TIMELINE_EVENTS.length); }} style={{
            padding: '0.4rem 0.75rem', borderRadius: '20px', border: `1px solid ${m.color}`, cursor: 'pointer',
            background: filter === m.slug ? m.color : '#FFF', color: filter === m.slug ? '#FFF' : m.color, fontSize: '0.8rem', fontWeight: 600,
          }}>
            {m.name.split(' ')[0]}
          </button>
        ))}
      </div>

      <div style={{ position: 'relative', paddingLeft: '1.5rem' }}>
        <div style={{ position: 'absolute', left: '7px', top: 0, bottom: 0, width: '2px', background: '#E0E0D8' }} />
        {filtered.slice(0, visibleCount).map((event, i) => {
          const color = MEMBER_COLOR[event.member] || '#3F5A40';
          return (
            <div key={i} style={{ position: 'relative', marginBottom: '1.75rem', opacity: playing && i === visibleCount - 1 ? 0.7 : 1, transition: 'opacity 0.3s' }}>
              <div style={{
                position: 'absolute', left: '-1.5rem', top: '4px',
                width: '14px', height: '14px', borderRadius: '50%',
                background: color, border: '2px solid #FAFAF7',
                boxShadow: `0 0 0 2px ${color}40`,
              }} />
              <div style={{ background: '#FFF', border: '1px solid #E0E0D8', borderRadius: '8px', padding: '1rem 1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem', gap: '0.5rem' }}>
                  <span style={{ fontWeight: 700, color: '#1A2B1A', fontSize: '0.9rem' }}>{event.label}</span>
                  <span style={{ fontSize: '0.6875rem', color: '#8A9A8A', whiteSpace: 'nowrap' }}>{event.date}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <span style={{
                    fontSize: '0.6875rem', padding: '0.15rem 0.5rem', borderRadius: '12px',
                    background: `${color}18`, color, fontWeight: 600,
                  }}>
                    {MEMBER_NAME[event.member]}
                  </span>
                </div>
                <p style={{ fontSize: '0.8375rem', color: '#5A6E5A', margin: 0, lineHeight: 1.5 }}>{event.detail}</p>
              </div>
            </div>
          );
        })}
        {visibleCount < filtered.length && !playing && (
          <button onClick={() => setVisibleCount(filtered.length)} style={{
            marginLeft: '-0.25rem', background: 'none', border: '1px dashed #C4C4B8', borderRadius: '6px',
            padding: '0.5rem 1rem', cursor: 'pointer', color: '#6A7E6A', fontSize: '0.8125rem', width: '100%',
          }}>
            Show {filtered.length - visibleCount} more events
          </button>
        )}
      </div>
    </div>
  );
}
