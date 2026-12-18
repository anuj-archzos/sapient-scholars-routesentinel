import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Judges Guide — SAPIENT SCHOLARS · EXCEPTIONS 2026',
  description: 'Complete technical brief for judges: tech stack rationale, checkpoint deliverables, per-person contributions, architecture decisions.',
};

const S = {
  page: { minHeight: '100vh', background: '#FAFAF8', fontFamily: 'var(--qp-font-body, system-ui, sans-serif)' } as React.CSSProperties,
  topBar: { background: '#3F5A40', color: '#fff', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' as const, gap: '8px', position: 'sticky' as const, top: 0, zIndex: 50 },
  badge: { background: '#7FC87A', color: '#1A2B1A', fontSize: 11, fontWeight: 800, padding: '3px 10px', borderRadius: 4, letterSpacing: '0.08em' } as React.CSSProperties,
  container: { maxWidth: 860, margin: '0 auto', padding: '40px 24px 80px' } as React.CSSProperties,
  h1: { fontSize: 28, fontWeight: 800, color: '#1A2B1A', marginBottom: 6 } as React.CSSProperties,
  h2: { fontSize: 18, fontWeight: 700, color: '#3F5A40', margin: '36px 0 14px', borderBottom: '2px solid #E8F0E8', paddingBottom: 8 } as React.CSSProperties,
  h3: { fontSize: 14, fontWeight: 700, color: '#1A2B1A', margin: '20px 0 8px' } as React.CSSProperties,
  p: { fontSize: 13.5, lineHeight: 1.7, color: '#374151', margin: '0 0 10px' } as React.CSSProperties,
  card: { background: '#fff', border: '1px solid #E5E7EB', borderRadius: 10, padding: '18px 20px', marginBottom: 12 } as React.CSSProperties,
  code: { background: '#F3F4F6', borderRadius: 4, padding: '2px 6px', fontSize: 12, fontFamily: 'monospace', color: '#1F2937' } as React.CSSProperties,
  pill: { display: 'inline-block', background: '#E8F0E8', color: '#3F5A40', borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 600, marginRight: 4, marginBottom: 4 } as React.CSSProperties,
  person: { display: 'flex', gap: 14, padding: '14px 16px', background: '#F9FAFB', borderRadius: 8, marginBottom: 10 } as React.CSSProperties,
  avatar: { width: 42, height: 42, borderRadius: '50%', background: '#3F5A40', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 15, flexShrink: 0 } as React.CSSProperties,
  qBox: { borderLeft: '3px solid #7FC87A', paddingLeft: 14, marginBottom: 18 } as React.CSSProperties,
  cpBadge: (cp: 1 | 2 | 3 | 4) => ({ display: 'inline-block', background: cp === 1 ? '#D1FAE5' : cp === 2 ? '#DBEAFE' : cp === 3 ? '#FEF3C7' : '#EDE9FE', color: cp === 1 ? '#065F46' : cp === 2 ? '#1E40AF' : cp === 3 ? '#92400E' : '#4C1D95', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 4, marginRight: 6, letterSpacing: '0.06em' } as React.CSSProperties),
};

const ACCOUNTS = [
  { email: 'superadmin@quillmont.com', role: 'super_admin', name: 'Michael Scott' },
  { email: 'admin@quillmont.com', role: 'admin', name: 'Dwight Schrute' },
  { email: 'dispatch@quillmont.com', role: 'dispatch_manager', name: 'Jim Halpert' },
  { email: 'inventory@quillmont.com', role: 'inventory_manager', name: 'Darryl Philbin' },
  { email: 'viewer@quillmont.com', role: 'viewer', name: 'Pam Beesly' },
  { email: 'demo@quillmont.com', role: 'demo', name: 'Ryan Howard' },
];

const TEAM = [
  {
    name: 'Anuj Dwivedi', initials: 'AD', role: 'Tech Lead & Full-Stack',
    cp1: ['Project bootstrapping — Next.js 15, TypeScript strict, ESLint, Tailwind with Quillmont design tokens', 'Dual-mode DB adapter (src/lib/db.ts) — single codebase for SQLite locally and Neon PostgreSQL on Vercel', 'All core API routes: /api/shipments, /api/vehicles, /api/stats, /api/notifications', '10-phase shipment lifecycle with status history tracking in shipment_history table', 'Neon database integration — fixed @neondatabase/serverless API break (sql() → sql.query())', 'Quillmont office theme — full CSS design token system with 7 custom properties'],
    cp2: ['Complete Auth & RBAC system — JWT (jose) + bcryptjs, 6 roles, 11 permission keys', 'middleware.ts route protection — JWT cookie verification on every protected request', 'login page, /api/auth/login, /api/auth/logout, /api/auth/me endpoints', 'Demo accounts seeded in both SQLite and Neon (pre-hashed — safe to commit)', 'DevLens engineering inspection system — 35+ elements registered', 'War Room animated timeline, Settings page, CP1/CP2 guided tour system', 'Dev-Ultra VS Code-like code explorer at /dev-ultra', 'All API route auth guards (view_* permission checks)'],
    why: 'Led end-to-end architecture. Chose the dual-mode DB pattern early because it eliminated an entire class of local/prod divergence bugs. Auth was added in CP2 to demonstrate production readiness.',
  },
  {
    name: 'Chetana Umashankar', initials: 'CU', role: 'Database & Architecture',
    cp1: ['Inventory schema design — 3-table data model (inventory_products, inventory_movements, restock_recommendations)', 'ShipmentTimeline.tsx — vertical event timeline with coloured status dots and coordinates', 'ARCHITECTURE.md — 5 Mermaid diagrams (system overview, DB ERD, request flow, component tree, deployment)'],
    cp2: ['Inventory seed data — 8 Quillmont SKUs with realistic stock levels, thresholds, and lead times', 'Architecture documentation update — CP2 schema ERD, Auth/RBAC sequence diagram, permission matrix', 'README redesign — full project documentation with architecture overview and checkpoint summaries'],
    why: 'Designed the data model to support forecasting from day one — 3-table inventory schema (products, movements, recommendations) was planned before any UI was written, which made the forecasting algorithm implementation straightforward.',
  },
  {
    name: 'Arpitha V', initials: 'AV', role: 'Analytics & UI',
    cp1: ['KpiCard.tsx — animated metric tile with up/down/neutral trend arrows and colour-coded borders', '/api/analytics — server-side aggregation: status breakdown, priority distribution, top-5 route rankings', 'AnalyticsPanel.tsx — horizontal progress bars and route leaderboard (no chart library dependency)'],
    cp2: ['/api/inventory/forecast — Reorder Point shortage prediction algorithm', '/api/inventory/restock — structured recommendations with approve/dismiss PATCH endpoint', 'Error pages — Quillmont-themed 404 "Shipment Not Found" and global error boundary'],
    why: 'Implemented analytics without a chart library because adding Recharts or Chart.js would have added ~200KB to the bundle for what amounts to progress bars. Custom components kept the bundle lean.',
  },
  {
    name: 'Bhavana Srinivas', initials: 'BS', role: 'Inventory UI & Notifications',
    cp1: ['SearchFilterBar.tsx — text search + status quick-filter chips + result count with live filtering', 'NotificationBell.tsx — 30-second poll with unread badge and slide-down panel'],
    cp2: ['StockroomSection.tsx — 5-tab inventory predictor dashboard (Overview, Products, Forecast, Recommendations, Movements)', 'ProductCard, ForecastRow, StockAdjustModal components — full inventory UI layer', 'Dashboard.tsx Stockroom integration — inventory as 8th first-class office section', 'DEPLOYMENT.md update — AUTH_SECRET, DEV_ULTRA_PASSWORD env vars documented'],
    why: 'Owned the entire Stockroom UI in CP2. The 5-tab design mirrors how a real warehouse manager would think about their inventory — overview first, then drill down to products, then predictions, then actions.',
  },
];

const TECH = [
  { name: 'Next.js 15 (App Router)', why: 'App Router gives us React Server Components, which means API calls for data-heavy pages (inventory, analytics) happen on the server — no client-side waterfall, no extra round trips. The file-system routing also made it trivial to add new pages for each team member without merge conflicts.' },
  { name: 'TypeScript (strict mode)', why: 'The DB adapter pattern relies on generics (query<T>) to ensure type safety across both SQLite and Neon backends. Without strict TypeScript we would have caught null-pointer bugs at runtime on the production Vercel deployment instead of locally.' },
  { name: 'better-sqlite3 (local) + @neondatabase/serverless (Vercel)', why: 'better-sqlite3 is synchronous and zero-setup for local dev — no Docker, no Postgres install. Neon serverless is the only Postgres driver that works in Vercel Edge without a persistent connection. The DbAdapter abstraction means zero code changes between environments.' },
  { name: 'Tailwind CSS + CSS custom properties', why: 'Tailwind handles layout and spacing. Quillmont brand colours (--qp-green-dark, --qp-beige, --qp-charcoal) are defined as CSS custom properties so both Tailwind classes and inline styles share the same source of truth.' },
  { name: 'jose (JWT) + bcryptjs', why: 'jose is the only JWT library that runs in the Next.js Edge runtime (middleware.ts). bcryptjs is a pure-JS bcrypt implementation — no native binaries, works on Vercel. The combination gives secure session management with no native module compilation required.' },
  { name: 'Leaflet.js (via react-leaflet)', why: 'Open source, OpenStreetMap tiles, no API key required. The map is SSR-disabled (dynamic import) because Leaflet requires window — this is the standard Next.js pattern for browser-only libraries.' },
];

const DECISIONS = [
  { q: 'Why SQLite locally but PostgreSQL on Vercel?', a: "Vercel's serverless filesystem is read-only except for /tmp. better-sqlite3 writes to a file, so it only works locally. Neon's serverless driver uses HTTP connections instead of TCP — the only way to connect to PostgreSQL from a Vercel function. The DbAdapter abstraction means you write PostgreSQL-dialect SQL once and it runs on both." },
  { q: 'Why no WebSockets for real-time tracking?', a: 'Vercel Serverless Functions cannot hold persistent connections — each function invocation has a cold-start and terminates. WebSocket upgrade requires a persistent server. We used polling (10s for dashboard data, 30s for notifications) which gives acceptable real-time semantics within the Vercel constraint.' },
  { q: 'Why jose instead of jsonwebtoken for JWT?', a: 'jsonwebtoken uses Node.js crypto which is not available in the Edge runtime. middleware.ts runs at the Edge (before the request hits a serverless function) so it needs a pure-JS JWT implementation. jose is the Next.js-recommended library for this exact use case.' },
  { q: 'Why keep the team events as a static JSON file instead of live GitHub API calls?', a: "The /team page crashed the Vercel build: it fetched /api/team/events during static prerendering, but that API URL doesn't exist until after the build completes — a chicken-and-egg problem. Static JSON (src/data/team-events.json) eliminates the dependency. The file is manually updated when the event list changes." },
  { q: 'Why no chart library for analytics?', a: 'Recharts or Chart.js would add 150-250KB to the client bundle. The analytics we display (status distributions, route rankings) are well-served by horizontal progress bars and ordered lists. KpiCard.tsx handles trend arrows with pure CSS borders. No library needed, 0KB added.' },
  { q: 'Is the inventory forecast AI/ML?', a: "The forecast uses the Reorder Point (ROP) formula — a classical operations research algorithm, not ML. daily_rate = outbound_30days / 30, reorder_point = safety_stock + (daily_rate × lead_time_days), days_until_stockout = current_stock / daily_rate. It is deterministic, explainable, and appropriate for the data volumes involved." },
];

export default function JudgesPage() {
  return (
    <div style={S.page}>
      <div style={S.topBar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={S.badge}>JUDGES GUIDE</span>
          <span style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const, maxWidth: '60vw' }}>THE SCHRUTE LOGISTICS · TEAM 11</span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link href="/" style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, textDecoration: 'none' }}>Dashboard →</Link>
          <Link href="/about" style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, textDecoration: 'none' }}>About →</Link>
          <Link href="/team" style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, textDecoration: 'none' }}>War Room →</Link>
        </div>
      </div>

      <div style={S.container}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={S.h1}>Judge&apos;s Technical Brief</h1>
          <p style={{ ...S.p, fontSize: 15, color: '#6B7280' }}>EXCEPTIONS 2026 · Path 04 · Logistics &amp; Inventory Intelligence Platform</p>
          <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 6, marginTop: 12 }}>
            {['Next.js 15', 'TypeScript', 'SQLite + Neon', 'JWT Auth', 'RBAC', 'Leaflet.js', 'Tailwind CSS', 'Vercel'].map(t => (
              <span key={t} style={S.pill}>{t}</span>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10, marginBottom: 32 }}>
          {[
            { label: 'Live Dashboard', href: '/', desc: 'Log in with demo accounts below' },
            { label: 'War Room', href: '/team', desc: 'Team timeline animation' },
            { label: 'About Quillmont', href: '/about', desc: 'Company & project context' },
            { label: 'Dev-Ultra', href: '/dev-ultra', desc: 'VS Code source explorer' },
          ].map(l => (
            <Link key={l.href} href={l.href} style={{ display: 'block', background: '#fff', border: '1px solid #E5E7EB', borderRadius: 8, padding: '12px 14px', textDecoration: 'none', color: 'inherit' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#3F5A40', marginBottom: 3 }}>{l.label} →</div>
              <div style={{ fontSize: 11, color: '#9CA3AF' }}>{l.desc}</div>
            </Link>
          ))}
        </div>

        {/* Demo accounts */}
        <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 10, padding: '16px 20px', marginBottom: 32 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#065F46', marginBottom: 10 }}>Demo Login Accounts</div>
          <p style={{ ...S.p, margin: '0 0 10px', fontSize: 12 }}>Accounts are seeded in both local SQLite and production Neon. Use <strong>superadmin</strong> for full access including user management at <code style={S.code}>/admin/users</code>.</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 6 }}>
            {ACCOUNTS.map(u => (
              <div key={u.email} style={{ background: '#fff', borderRadius: 6, padding: '8px 10px', border: '1px solid #D1FAE5' }}>
                <code style={{ ...S.code, background: 'none', padding: 0, fontSize: 11, display: 'block', marginBottom: 2 }}>{u.email}</code>
                <span style={{ fontSize: 11, color: '#065F46', fontWeight: 600 }}>{u.role}</span>
                <span style={{ fontSize: 11, color: '#9CA3AF' }}> · {u.name}</span>
              </div>
            ))}
          </div>
          <p style={{ ...S.p, margin: '10px 0 0', fontSize: 11, color: '#6B7280' }}>Credentials available from the team or in LOCAL_DEMO_CREDENTIALS.txt (gitignored).</p>
        </div>

        {/* CP1 */}
        <h2 style={S.h2}><span style={S.cpBadge(1)}>CHECKPOINT 1</span>Core Shipment Tracking Platform</h2>
        <div style={S.card}>
          <p style={S.p}>Full-stack shipment tracking dashboard with an office-themed navigation system modelled on the Dunder Mifflin Scranton branch. Runs identically in development (SQLite) and production (Neon PostgreSQL) with zero code changes.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 6, marginBottom: 10 }}>
            {['8 Office Sections', 'Leaflet Map', '10-Phase Lifecycle', 'Live Analytics', 'Notification Bell', 'Dual-Mode DB'].map(f => (
              <span key={f} style={{ ...S.pill, background: '#D1FAE5', color: '#065F46' }}>{f}</span>
            ))}
          </div>
          <ul style={{ margin: '0 0 0 18px', padding: 0 }}>
            {['Dashboard with 8 navigation sections: Reception (KPIs), Bullpen (staff), Manager\'s Office, Conference Room (analytics), Warehouse, Stockroom, Dispatch (shipment CRUD), Live Tracking (map)', '5 shipments pre-seeded with 3 vehicles and full status history across 10 lifecycle phases', 'Real-time data: dashboard polls every 10s, notifications poll every 30s', 'SearchFilterBar: live text search + status quick-filter chips', 'AnalyticsPanel: status distributions, priority breakdown, top-5 route rankings, delivery rate', 'LiveMap: Leaflet.js with vehicle and shipment markers, no API key required'].map((item, i) => (
              <li key={i} style={{ ...S.p, marginBottom: 4 }}>{item}</li>
            ))}
          </ul>
        </div>

        {/* CP2 */}
        <h2 style={S.h2}><span style={S.cpBadge(2)}>CHECKPOINT 2</span>Intelligence &amp; Security Layer</h2>
        <div style={S.card}>
          <p style={S.p}>Production-grade authentication (JWT + RBAC), inventory intelligence engine with shortage forecasting, and the DevLens engineering inspection system for judges to explore the codebase interactively.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 6, marginBottom: 10 }}>
            {['JWT Auth', '6 RBAC Roles', 'ROP Forecasting', 'Restock Recs', 'DevLens Inspector', 'War Room', 'Dev-Ultra'].map(f => (
              <span key={f} style={{ ...S.pill, background: '#DBEAFE', color: '#1E40AF' }}>{f}</span>
            ))}
          </div>
          <ul style={{ margin: '0 0 0 18px', padding: 0 }}>
            {['Auth system: HS256 JWT (jose), bcryptjs (cost factor 10), httpOnly cookie sessions, 8h expiry, 6 demo accounts', 'RBAC middleware: protects all routes, 11 permission keys, can(role, permission) helper', 'Inventory intelligence: 8 SKUs, Reorder Point forecasting, urgency classification, approve/dismiss recommendations', 'StockroomSection: 5-tab UI (Overview, Products, Forecast, Recommendations, Movements)', 'DevLens: hover-inspect any UI element, see file path, API calls, data shape, design decisions', 'War Room: animated team contribution timeline with 25 events, play/pause/speed controls', 'Dev-Ultra: VS Code-like code explorer at /dev-ultra with syntax highlighting and architecture viewer'].map((item, i) => (
              <li key={i} style={{ ...S.p, marginBottom: 4 }}>{item}</li>
            ))}
          </ul>
        </div>

        {/* CP3 */}
        <h2 style={S.h2}><span style={S.cpBadge(3)}>CHECKPOINT 3</span>Supplier Procurement Intelligence</h2>
        <div style={S.card}>
          <p style={S.p}>Full supplier scorecard system built by Arpitha V. 4-component weighted reliability scoring with Bayesian shrinkage for small samples, monthly history charts, and procurement insights connecting supplier performance to inventory reorder recommendations.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 6, marginBottom: 10 }}>
            {['Supplier Scorecards', '4-Component Scoring', 'Bayesian Shrinkage', 'Tier A–D Classification', 'Monthly History Charts', 'Procurement Insights', '3 New DB Tables', '3 New Permissions'].map(f => (
              <span key={f} style={{ ...S.pill, background: '#FEF3C7', color: '#92400E' }}>{f}</span>
            ))}
          </div>
          <ul style={{ margin: '0 0 0 18px', padding: 0 }}>
            {[
              'Scoring formula: on-time delivery (35%) + fill rate (25%) + quality/rejection rate (20%) + lead-time consistency (20%) = total score 0–100',
              'Bayesian shrinkage (K=3, prior=60%) prevents extreme scores for suppliers with fewer than 3 deliveries — new suppliers get tier N (not rated) rather than misleading extremes',
              'Tier classification: A (≥85 Trusted) · B (≥70 Reliable) · C (≥55 Watch list) · D (<55 At Risk) · N (insufficient data)',
              '8 suppliers seeded with realistic delivery history — all labelled DEMO SEED in the UI; recorded deliveries labelled RECORDED',
              'API routes: GET /api/suppliers (scorecards), GET /api/suppliers/:id (detail + history), GET/POST /api/suppliers/deliveries, GET /api/suppliers/insights',
              'Three new RBAC permissions: view_suppliers, manage_suppliers, record_supplier_delivery',
            ].map((item, i) => (
              <li key={i} style={{ ...S.p, marginBottom: 4 }}>{item}</li>
            ))}
          </ul>
        </div>

        {/* CP4 */}
        <h2 style={S.h2}><span style={S.cpBadge(4)}>CHECKPOINT 4</span>Smart Warehouse &amp; Supply Chain Optimizer</h2>
        <div style={S.card}>
          <p style={S.p}>Automated inventory monitoring and delivery route optimization integrating all four checkpoints. The Smart Warehouse runs health scoring continuously from live inventory data. The Route Planner applies a nearest-neighbour TSP algorithm to real shipment coordinates to recommend efficient delivery sequences.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 6, marginBottom: 10 }}>
            {['Smart Warehouse', 'Route Optimizer', 'Nearest-Neighbour TSP', 'Haversine Distances', 'Zone Health Scoring', 'Supplier-Aware Alerts', '2 New API Routes', '2 New Dashboard Sections'].map(f => (
              <span key={f} style={{ ...S.pill, background: '#EDE9FE', color: '#4C1D95' }}>{f}</span>
            ))}
          </div>
          <ul style={{ margin: '0 0 0 18px', padding: 0 }}>
            {[
              'Smart Warehouse health score = (ok_items × 100 + warning_items × 50 + critical_items × 0) / total_items — computed live from inventory thresholds',
              'Three warehouse zones: Paper & Standard Stock (category=paper), Specialty & Heavy Stock (cardstock/specialty/premium), Packaging & Supplies (envelope/packaging)',
              'Automated alerts: critical (stock ≤ safety_stock), warning (stock ≤ reorder_point), info (days_until_stockout < 30) — each alert links to the best available supplier from CP3 scorecard data',
              'Route optimizer: Nearest-Neighbour greedy TSP with priority weighting (urgent=0.5× effective distance, low=1.3×). Haversine formula on real shipment lat/lng coordinates. Returns optimized stop order, per-segment distances, cumulative distance, estimated hours, and % savings vs original order',
              'All routes labelled [ROUTE SIMULATED] — demonstration algorithm using real coordinates, not live GPS navigation',
              'Two new RBAC permissions: view_warehouse_monitoring, run_route_optimization',
            ].map((item, i) => (
              <li key={i} style={{ ...S.p, marginBottom: 4 }}>{item}</li>
            ))}
          </ul>
        </div>

        {/* 5 Demo Scenarios */}
        <h2 style={S.h2}>5 End-to-End Demo Scenarios</h2>
        <p style={S.p}>Five recommended walkthroughs covering all four checkpoints. Launch the <strong>Demo Tour</strong> button in the dashboard header to follow these interactively with on-screen guidance.</p>
        <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 12, marginBottom: 12 }}>
          {[
            {
              num: 1, title: 'Morning Dispatch Check', role: 'dispatch_manager',
              steps: ['Log in as dispatch@quillmont.com', 'Reception → check 6 live KPI tiles (total, active, in transit, delivered, delayed, vehicles out)', 'Navigate to Dispatch → filter by "delayed" status', 'Click a delayed shipment row → ShipmentModal shows full 10-phase lifecycle timeline with timestamps', 'Check the notification bell for overdue alerts'],
              look: 'Real-time data refresh, 10-phase status history, priority colour-coding on the shipment table',
            },
            {
              num: 2, title: 'Inventory Shortage Response', role: 'inventory_manager',
              steps: ['Log in as inventory@quillmont.com', 'Navigate to Smart Warehouse → check automated health score and alert feed', 'Note which products are CRITICAL (below safety stock) and which suppliers are recommended', 'Navigate to Stockroom → Forecast tab → review days-until-stockout per SKU', 'Recommendations tab → click Approve on a critical restock suggestion'],
              look: 'Health score gauge, zone-based inventory cards, supplier tier badges on alert actions, approve/dismiss buttons',
            },
            {
              num: 3, title: 'Route Optimization', role: 'dispatch_manager',
              steps: ['Log in as dispatch@quillmont.com', 'Navigate to Dispatch → note active shipments (dispatched/in_transit) and their destinations', 'Navigate to Route Planner → shipments auto-load as checkboxes', 'Select 3+ shipments → click Optimize Route', 'Review: original distance vs optimized distance, % savings, ordered stop list with per-segment km, SVG route projection'],
              look: 'Nearest-neighbour TSP result, priority weighting effect (urgent stops appear earlier), clear [ROUTE SIMULATED] disclaimer',
            },
            {
              num: 4, title: 'Supplier Intelligence Review', role: 'inventory_manager',
              steps: ['Log in as inventory@quillmont.com', 'Navigate to Procurement (Supplier Scorecard) → sort by Score', 'Compare Tier A vs Tier D suppliers — check score, on-time %, fill rate, quality bars', 'Click the highest-scored supplier → detail drawer opens', 'Review monthly history chart, all delivery records, and system verdict'],
              look: 'Score ring visualisation, tier colour coding, confidence bands, monthly bar chart, delivery-level data with quantities ordered vs received',
            },
            {
              num: 5, title: 'End-of-Day Analytics Brief', role: 'super_admin',
              steps: ['Log in as superadmin@quillmont.com', 'Navigate to Conference Room → review status distribution, priority breakdown, top-5 routes', 'Check on-time delivery percentage', 'Click notification bell → review delayed and delivered alerts', 'Go to Settings → enable DevLens → hover UI elements to inspect component metadata'],
              look: 'Server-side aggregated analytics, notification timeline, DevLens inspector panel with component file paths and design decisions',
            },
          ].map(s => (
            <div key={s.num} style={{ ...S.card, borderLeft: '4px solid #3F5A40' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span style={{ background: '#3F5A40', color: '#fff', fontWeight: 800, fontSize: 13, width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{s.num}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#1A2B1A' }}>{s.title}</div>
                  <code style={{ ...S.code, fontSize: 11 }}>{s.role}</code>
                </div>
              </div>
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#3F5A40', marginBottom: 5 }}>Steps:</div>
                <ol style={{ margin: 0, paddingLeft: 18 }}>
                  {s.steps.map((step, i) => <li key={i} style={{ ...S.p, marginBottom: 3, fontSize: 12.5 }}>{step}</li>)}
                </ol>
              </div>
              <div style={{ background: '#F0FDF4', borderRadius: 6, padding: '8px 10px', fontSize: 12, color: '#065F46' }}>
                <strong>What to look for:</strong> {s.look}
              </div>
            </div>
          ))}
        </div>

        {/* Engineering Standards / Badges */}
        <h2 style={S.h2}>Engineering Standards &amp; Adherence</h2>
        <p style={S.p}>Production engineering practices applied across all four checkpoints from day one.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' as const, gap: 10, marginBottom: 32 }}>
          {[
            { title: 'TypeScript Strict Mode', desc: 'tsconfig.json has "strict": true throughout. query<T>() generics enforce type safety across both DB backends. No any in business logic.' },
            { title: 'RBAC on Every API Route', desc: 'All 20+ API routes check can(role, permission) or requirePermission() server-side before accessing data. No client-side trust.' },
            { title: 'Dual-Mode Database', desc: 'Single codebase: SQLite (local) and Neon PostgreSQL (Vercel) via DbAdapter interface. All SQL uses $1 params; adapter handles dialect differences at runtime.' },
            { title: 'No Hardcoded Secrets', desc: 'AUTH_SECRET, DATABASE_URL, DEV_ULTRA_PASSWORD are env vars only. LOCAL_DEMO_CREDENTIALS.txt is gitignored. No tokens in source.' },
            { title: 'force-dynamic API Routes', desc: 'Every API route exports dynamic = "force-dynamic" to prevent Next.js caching stale data on Vercel. Verified across all 20+ routes.' },
            { title: 'Simulated Data Clearly Labelled', desc: 'All vehicle positions marked [SIMULATED]. Seed supplier deliveries marked DEMO SEED in the UI. No fabricated metrics claimed as real.' },
            { title: 'Error Boundaries', desc: 'Global error.tsx and 404 not-found.tsx with Quillmont branding. All API routes return { error: string } with appropriate HTTP status codes.' },
            { title: 'Mobile Responsive', desc: 'All dashboard sections use auto-fill minmax() grids. Horizontal scroll on table-heavy views. Tested across screen widths from 375px.' },
            { title: 'No Unnecessary Dependencies', desc: 'Zero chart libraries (custom progress bars). No date libraries (native Date). No state management library. Bundle stays lean.' },
            { title: 'Build Always Passes', desc: 'npm run build (exit 0) verified before every push to main. TypeScript errors caught at build time. Two pre-existing Turbopack warnings acknowledged (db.ts filesystem access).' },
          ].map(b => (
            <div key={b.title} style={{ background: '#fff', border: '1px solid #E5E7EB', borderLeft: '3px solid #7FC87A', borderRadius: 8, padding: '12px 14px' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1A2B1A', marginBottom: 4 }}>✅ {b.title}</div>
              <div style={{ fontSize: 12, color: '#6B7280', lineHeight: 1.5 }}>{b.desc}</div>
            </div>
          ))}
        </div>

        {/* Team */}
        <h2 style={S.h2}>Per-Person Contributions</h2>
        {TEAM.map(m => (
          <div key={m.name} style={S.card}>
            <div style={S.person}>
              <div style={S.avatar}>{m.initials}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: '#1A2B1A' }}>{m.name}</div>
                <div style={{ fontSize: 12, color: '#6B7280', marginBottom: 4 }}>{m.role}</div>
                <p style={{ ...S.p, margin: 0, fontStyle: 'italic', fontSize: 12 }}>{m.why}</p>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#065F46', marginBottom: 6, background: '#D1FAE5', display: 'inline-block', padding: '2px 8px', borderRadius: 4 }}>CP1</div>
                <ul style={{ margin: '8px 0 0 16px', padding: 0 }}>{m.cp1.map((c, i) => <li key={i} style={{ ...S.p, fontSize: 12.5, marginBottom: 3 }}>{c}</li>)}</ul>
              </div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#1E40AF', marginBottom: 6, background: '#DBEAFE', display: 'inline-block', padding: '2px 8px', borderRadius: 4 }}>CP2</div>
                <ul style={{ margin: '8px 0 0 16px', padding: 0 }}>{m.cp2.map((c, i) => <li key={i} style={{ ...S.p, fontSize: 12.5, marginBottom: 3 }}>{c}</li>)}</ul>
              </div>
            </div>
          </div>
        ))}

        {/* Tech stack */}
        <h2 style={S.h2}>Tech Stack Rationale</h2>
        {TECH.map(t => (
          <div key={t.name} style={S.qBox}>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#1A2B1A', marginBottom: 4 }}>{t.name}</div>
            <p style={S.p}>{t.why}</p>
          </div>
        ))}

        {/* Decisions */}
        <h2 style={S.h2}>Architecture Decisions &amp; Q&amp;A</h2>
        {DECISIONS.map((d, i) => (
          <div key={i} style={{ ...S.card, marginBottom: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: '#1A2B1A', marginBottom: 8 }}>Q: {d.q}</div>
            <p style={{ ...S.p, margin: 0 }}>A: {d.a}</p>
          </div>
        ))}

        {/* How-to */}
        <h2 style={S.h2}>How-To for Judges</h2>
        {[
          { q: 'How do I start a guided tour?', a: 'On the main dashboard, click "CP1 Tour" or "CP2 Tour" in the top header. The tour dims the screen and walks you through each feature with explanations. Use arrow keys or the Next button to advance. Press Escape to exit.' },
          { q: 'How do I use the DevLens inspector?', a: 'Go to Settings (top-right header) and enable DevLens. Then hover any UI element — a blue inspection ring appears. Click to open the Inspector Panel on the right, showing the component name, file path, API endpoints, and design decisions.' },
          { q: 'How do I explore the source code?', a: 'Navigate to /dev-ultra and enter the Dev-Ultra password (set via DEV_ULTRA_PASSWORD env var on Vercel, default is in DEPLOYMENT.md). You get a VS Code-like file explorer with syntax highlighting and an Architecture tab showing the full Mermaid diagrams.' },
          { q: 'What does the inventory forecast predict?', a: 'For each of the 8 SKUs, it calculates how many days of stock remain at the current consumption rate, and whether a reorder should be triggered now given the supplier lead time and safety stock threshold. The Recommendations tab lists SKUs that have crossed their reorder point.' },
          { q: 'What happens when I approve/dismiss a restock recommendation?', a: 'PATCH /api/inventory/restock/:id updates the status field to approved or dismissed. All changes are persisted to the database. This simulates a warehouse manager acting on AI-generated restocking advice.' },
        ].map((d, i) => (
          <div key={i} style={{ ...S.card, marginBottom: 8 }}>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: '#1A2B1A', marginBottom: 6 }}>Q: {d.q}</div>
            <p style={{ ...S.p, margin: 0 }}>A: {d.a}</p>
          </div>
        ))}

        <div style={{ marginTop: 48, textAlign: 'center' as const, padding: '24px', background: '#3F5A40', borderRadius: 12, color: '#fff' }}>
          <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 6 }}>SAPIENT SCHOLARS · Team 11</div>
          <div style={{ fontSize: 13, opacity: 0.8, marginBottom: 16 }}>Anuj Dwivedi · Chetana Umashankar · Arpitha V · Bhavana Srinivas</div>
          <div style={{ fontSize: 12, opacity: 0.6, fontStyle: 'italic' }}>Bears. Beets. EXCEPTIONS 2026.</div>
        </div>
      </div>
    </div>
  );
}
