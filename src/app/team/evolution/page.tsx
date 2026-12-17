export const metadata = {
  title: 'Project Evolution — War Room',
};

const PHASES = [
  {
    id: 'CP1',
    label: 'Checkpoint 1',
    subtitle: 'Foundation',
    color: '#3F5A40',
    delivered: [
      'Next.js 15 App Router + TypeScript strict mode',
      'Dual-mode DB adapter (SQLite + Neon PostgreSQL)',
      'Quillmont Paper Co. office theme — 7-section navigation',
      '10-phase interactive shipment lifecycle slider',
      'MapLibre GL JS vehicle map (OpenStreetMap tiles)',
      '/api/vehicles, /api/shipments, /api/routes, /api/analytics',
      'AnalyticsPanel — status breakdown, delivery rates, top routes',
      'NotificationBell — 30-second polling, unread count',
      'SearchFilterBar — text + status chip filters',
      'ShipmentTimeline — vertical event log',
      'Vercel deployment + branch strategy (main/staging/develop/feature/*)',
    ],
    tables: ['vehicles (8)', 'shipments (20)', 'status_events (60)', 'routes (12)'],
  },
  {
    id: 'CP2',
    label: 'Checkpoint 2',
    subtitle: 'Intelligence',
    color: '#4A7FA5',
    delivered: [
      'Neon PostgreSQL wired to Vercel production',
      'Fixed @neondatabase/serverless breaking change',
      '3 new inventory tables seeded with Quillmont SKUs',
      'Reorder Point forecasting algorithm (daily rate × lead time + safety stock)',
      'Risk classification: critical / warning / ok',
      '/api/inventory — 6 routes covering CRUD + movements + restock',
      'StockroomSection — 5-tab dashboard (Overview → Forecast → Recommendations)',
      'ProductCard, ForecastRow, StockAdjustModal components',
      'Approve / dismiss workflow for restock recommendations',
      'README redesign — story-driven with infrastructure links',
      'ARCHITECTURE.md — 5 Mermaid diagrams',
      'War Room team pages — GitHub live data, SVG avatars, decisions log',
    ],
    tables: ['inventory_products (8)', 'inventory_movements (19)', 'restock_recommendations (auto)'],
  },
];

const STATS = [
  { label: 'API Routes', value: '15+' },
  { label: 'React Components', value: '20+' },
  { label: 'DB Tables', value: '7' },
  { label: 'Seed Records', value: '100+' },
  { label: 'Vercel Deployments', value: '2' },
  { label: 'Team Members', value: '4' },
];

export default function EvolutionPage() {
  return (
    <div style={{ padding: '3rem 2rem', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <p style={{ fontSize: '0.75rem', letterSpacing: '0.12em', color: '#3F5A40', textTransform: 'uppercase', fontWeight: 600, marginBottom: '0.5rem' }}>
          Project Story
        </p>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1A2B1A', margin: '0 0 0.5rem' }}>
          How RouteSentinel Grew
        </h1>
        <p style={{ color: '#5A6E5A', margin: 0, fontSize: '0.875rem' }}>
          Two checkpoints. From a skeleton dashboard to a full shipment intelligence platform.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.75rem', marginBottom: '2.5rem' }}>
        {STATS.map(stat => (
          <div key={stat.label} style={{
            background: '#FFFFFF', border: '1px solid #D4D4C8', borderRadius: '8px', padding: '1rem 0.75rem', textAlign: 'center',
          }}>
            <div style={{ fontSize: '1.375rem', fontWeight: 800, color: '#3F5A40', marginBottom: '0.25rem' }}>{stat.value}</div>
            <div style={{ fontSize: '0.6875rem', color: '#6A7E6A', fontWeight: 500 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        {PHASES.map(phase => (
          <div key={phase.id} style={{
            background: '#FFFFFF', border: '1px solid #D4D4C8', borderRadius: '10px', overflow: 'hidden',
          }}>
            <div style={{ background: phase.color, padding: '1.25rem 1.5rem' }}>
              <div style={{ fontSize: '0.6875rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.3rem' }}>
                {phase.id} · {phase.subtitle}
              </div>
              <h2 style={{ color: '#FFF', fontSize: '1.125rem', fontWeight: 700, margin: 0 }}>{phase.label}</h2>
            </div>
            <div style={{ padding: '1.25rem 1.5rem' }}>
              <div style={{ fontSize: '0.6875rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#8A9A8A', fontWeight: 600, marginBottom: '0.75rem' }}>
                Delivered
              </div>
              <ul style={{ margin: '0 0 1.25rem', padding: '0 0 0 1.1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {phase.delivered.map((item, i) => (
                  <li key={i} style={{ fontSize: '0.8125rem', color: '#3A4E3A', lineHeight: 1.4 }}>{item}</li>
                ))}
              </ul>
              <div style={{ fontSize: '0.6875rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#8A9A8A', fontWeight: 600, marginBottom: '0.5rem' }}>
                Schema
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {phase.tables.map(t => (
                  <span key={t} style={{
                    fontSize: '0.6875rem', padding: '0.2rem 0.6rem', borderRadius: '4px',
                    background: `${phase.color}14`, color: phase.color, fontWeight: 600, fontFamily: 'monospace',
                  }}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: '#F5F5F0', border: '1px solid #D4D4C8', borderRadius: '8px', padding: '1.5rem' }}>
        <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1A2B1A', margin: '0 0 0.75rem' }}>
          What Would Checkpoint 3 Look Like?
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.75rem' }}>
          {[
            { title: 'WebSocket upgrade', desc: 'Replace 30-second polling with true push — requires a persistent runtime (Vercel Edge Functions or a separate WS server).' },
            { title: 'AI disruption detection', desc: '/api/incidents endpoint using LLM classification on status event patterns to flag anomalies proactively.' },
            { title: 'PostgreSQL migration', desc: 'Full migration off SQLite with proper Alembic-style versioned migrations and connection pooling via PgBouncer.' },
          ].map(item => (
            <div key={item.title} style={{ background: '#FFF', border: '1px solid #E0E0D8', borderRadius: '6px', padding: '1rem' }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#1A2B1A', marginBottom: '0.4rem' }}>{item.title}</div>
              <div style={{ fontSize: '0.8rem', color: '#6A7E6A', lineHeight: 1.5 }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
