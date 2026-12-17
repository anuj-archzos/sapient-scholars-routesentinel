export interface TeamMember {
  slug: string;
  name: string;
  github: string;
  institution: string;
  role: string;
  avatar: string;
  color: string;
  intro: string;
  prNumbers: number[];
  checkpoints: {
    cp1: string[];
    cp2: string[];
  };
  technicalAreas: string[];
  deepDive: string;
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    slug: 'anuj',
    name: 'Anuj Dwivedi',
    github: 'anuj-archzos',
    institution: '—',
    role: 'Lead Architect',
    avatar: '/assets/team/anuj.svg',
    color: '#3F5A40',
    intro: 'Considers himself a 10x engineer. The other team members are still calculating the multiplier.',
    prNumbers: [],
    checkpoints: {
      cp1: [
        'Dual-mode DB adapter (SQLite + Neon)',
        'Quillmont office theme and 7-section navigation',
        '10-phase shipment lifecycle',
        'All API routes — initial implementation',
        'Vercel deployment configuration',
      ],
      cp2: [
        'Neon database integration and env setup',
        'Fixed @neondatabase/serverless API break (sql → sql.query)',
        'Production deployment pipeline',
        'All branches synced (main/staging/develop)',
      ],
    },
    technicalAreas: ['System architecture', 'Database layer', 'DevOps', 'Deployment'],
    deepDive: `Anuj designed and built the dual-mode database adapter in src/lib/db.ts — the foundational piece that lets the application run against SQLite locally and Neon PostgreSQL in production without any code changes. The adapter implements a DbAdapter interface with query<T>, queryOne<T>, and execute methods. The SQLite implementation normalises PostgreSQL syntax at runtime: $1/$2 positional parameters become ?, type casts like ::int are stripped, NOW() becomes datetime('now'), and ILIKE becomes LIKE. This means every other developer can write standard PostgreSQL-style SQL without thinking about the local database.

The Quillmont office theme — the CSS design token system, the 7-section navigation, the full application layout — was also Anuj's work. He also handled all Vercel and Neon deployment configuration, including discovering and fixing a breaking API change in @neondatabase/serverless where sql() had to become sql.query(). Without this fix, every production request to any API route would have failed silently.`,
  },
  {
    slug: 'arpitha',
    name: 'Arpitha V',
    github: '06ARPITHA',
    institution: 'Bangalore Institute of Technology',
    role: 'Analytics & Forecasting Engineer',
    avatar: '/assets/team/arpitha.svg',
    color: '#4A7FA5',
    intro: 'Believes every problem is a data problem. Has evidence to support this. The evidence is a spreadsheet.',
    prNumbers: [2, 5, 8],
    checkpoints: {
      cp1: [
        'KpiCard.tsx — metric tile with trend indicator',
        'RecentActivity.tsx — live feed of last 5 events',
        '/api/analytics — status breakdown, routes, delivery rates',
        'AnalyticsPanel.tsx — progress bars, route leaderboard, priority tiles',
      ],
      cp2: [
        '/api/inventory — list all products with computed forecast',
        '/api/inventory/[id] — product detail and stock patch',
        '/api/inventory/forecast — Reorder Point shortage predictions',
        '/api/inventory/restock — generate recommendations',
        '/api/inventory/restock/[id] — approve or dismiss',
        '/api/inventory/movements — record manual movements',
      ],
    },
    technicalAreas: ['API design', 'Forecasting algorithm', 'Data visualisation', 'React components'],
    deepDive: `Arpitha built the entire analytics layer across both checkpoints. In Checkpoint 1, she implemented the /api/analytics endpoint which aggregates shipment data into status breakdowns, delivery rates, priority distributions and top-5 route rankings. The AnalyticsPanel component renders this as a live dashboard with horizontal progress bars, a route leaderboard and KPI tiles.

For Checkpoint 2, she designed and implemented the Reorder Point forecasting algorithm. The /api/inventory/forecast endpoint calculates daily consumption rate from the last 30 days of outbound movements, computes the reorder point as (daily_rate × lead_time_days) + safety_stock, and estimates days_until_stockout. Products are classified as critical (stock ≤ safety_stock), warning (stock ≤ reorder_point) or ok. The /api/inventory/restock endpoint generates structured recommendations with urgency levels, recommended quantities and human-readable explanations of the calculation. The approve/dismiss workflow in /api/inventory/restock/[id] lets the operations team act on recommendations without developer intervention.`,
  },
  {
    slug: 'chetana',
    name: 'Chetana U',
    github: 'Chetana-Umashankar',
    institution: 'Bangalore Institute of Technology, VTU',
    role: 'Systems Architect',
    avatar: '/assets/team/chetana.svg',
    color: '#7A6FA5',
    intro: 'Draws system diagrams at a level of detail that makes infrastructure engineers nervous. This is considered a compliment.',
    prNumbers: [1, 4, 7],
    checkpoints: {
      cp1: [
        'ShipmentTimeline.tsx — vertical event timeline with coloured dots',
        'ARCHITECTURE.md — 5 Mermaid diagrams',
        'System overview, DB ERD, request flow, component tree, deployment topology',
      ],
      cp2: [
        'inventory_products table — SKUs, stock levels, thresholds, lead times',
        'inventory_movements table — event log for every stock change',
        'restock_recommendations table — generated alerts with approve/dismiss',
        'Schema init for SQLite (AUTOINCREMENT) and Neon (GENERATED ALWAYS AS IDENTITY)',
        'Seed data: 8 Quillmont SKUs and 19 movement records',
      ],
    },
    technicalAreas: ['Database schema design', 'System documentation', 'React components', 'Data modelling'],
    deepDive: `Chetana built the ShipmentTimeline component — the vertical timeline that shows every status change in a shipment's journey. Each event shows a coloured dot (green for delivered, amber for in-transit, red for delayed), the status label, timestamp, location coordinates and any notes. The most recent event gets a larger glowing dot to draw the eye. The component receives a shipment ID and fetches its own history from /api/shipments/[id].

For the architecture documentation, she produced five Mermaid diagrams in ARCHITECTURE.md: the full system overview from browser to database, an entity-relationship diagram for all six database tables, a request-response sequence diagram, the React component tree, and the deployment topology showing local dev vs Vercel production.

For Checkpoint 2, Chetana designed the three-table inventory schema. The inventory_products table stores SKUs, stock levels, min/safety/max thresholds, lead times and unit costs. The inventory_movements table is the event log — every inbound, outbound, adjustment or return with an optional shipment reference. The restock_recommendations table captures generated recommendations with urgency, reasoning and approve/dismiss status. She wrote the schema initialisation for both SQLite and Neon and seeded 8 Quillmont products and 19 movement records to make the forecasting functional from day one.`,
  },
  {
    slug: 'bhavana',
    name: 'Bhavana S',
    github: 'Bhavana17-Srinivas',
    institution: 'Visvesvaraya Technological University',
    role: 'UI Engineer',
    avatar: '/assets/team/bhavana.svg',
    color: '#5E7D5A',
    intro: 'Responsible for the parts of the application that people actually see. Takes this responsibility seriously. Everyone else is grateful.',
    prNumbers: [3, 6, 9],
    checkpoints: {
      cp1: [
        'SearchFilterBar.tsx — text search, status chips, result count, clear',
        'NotificationBell.tsx — header alert bell with 30-second poll and unread badge',
        '/api/notifications — delayed, OFD and recently-delivered events',
      ],
      cp2: [
        'StockroomSection.tsx — 5-tab inventory predictor dashboard',
        'ProductCard.tsx — stock level card with risk badge and progress bar',
        'ForecastRow.tsx — shortage prediction row with days-to-stockout',
        'StockAdjustModal.tsx — manual stock adjustment modal',
        'Dashboard.tsx integration — Stockroom as eighth nav section',
      ],
    },
    technicalAreas: ['React component design', 'UI/UX', 'Data presentation', 'Interactive components'],
    deepDive: `Bhavana built all the user-facing components that deal with exceptions and search. The SearchFilterBar provides a text input that searches tracking numbers, customer names and destinations, quick-filter chips for status, a More dropdown for extended options and a live result count. The NotificationBell polls /api/notifications every 30 seconds, maintains an unread count badge on the bell icon and shows a click-to-open dropdown panel with colour-coded icons: red for delayed, amber for out-for-delivery, green for delivered.

For Checkpoint 2, Bhavana built the entire Stockroom interface — the eighth section of the office navigation. The StockroomSection component has five sub-tabs: Overview with KPI tiles and an alert list, Products with a full table and quick-adjust buttons, Forecast with days-to-stockout predictions, Recommendations with approve/dismiss buttons that call /api/inventory/restock/[id] via PATCH, and Movement History showing the last 50 stock events. Every interactive element has a working API call behind it.`,
  },
];

export function getMemberBySlug(slug: string): TeamMember | undefined {
  return TEAM_MEMBERS.find(m => m.slug === slug);
}

export const LOGIN_MAP: Record<string, string> = {
  'anuj-archzos': 'anuj',
  '06ARPITHA': 'arpitha',
  'Chetana-Umashankar': 'chetana',
  'Bhavana17-Srinivas': 'bhavana',
};
