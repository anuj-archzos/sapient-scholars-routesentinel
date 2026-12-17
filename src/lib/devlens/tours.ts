export interface TourStep {
  id: string;
  title: string;
  body: string;
  subtext?: string;
  targetSelector?: string;
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  action?: string;
  navigateTo?: string;
}

export interface Tour {
  id: 'cp1' | 'cp2';
  name: string;
  badge: string;
  color: string;
  accent: string;
  steps: TourStep[];
}

export const TOURS: Record<'cp1' | 'cp2', Tour> = {
  cp1: {
    id: 'cp1',
    name: 'Checkpoint 1',
    badge: 'CP1',
    color: '#3F5A40',
    accent: '#7FC87A',
    steps: [
      {
        id: 'cp1-intro',
        title: 'Checkpoint 1 — The Core Platform',
        body: 'The Schrute Logistics: a full-stack shipment tracking dashboard for Quillmont Paper Co. built by SAPIENT SCHOLARS (Team 11) for EXCEPTIONS 2026.',
        subtext: 'Next.js 15 · TypeScript · SQLite (local) · Neon PostgreSQL (prod) · Leaflet maps · Tailwind CSS',
        position: 'center',
      },
      {
        id: 'cp1-nav',
        title: 'The Office Navigation',
        body: 'The dashboard is modelled as a Dunder Mifflin office. 8 sections correspond to real office spaces — Reception, Bullpen, Manager\'s Office, Conference Room, Warehouse, Stockroom, Dispatch, Live Tracking.',
        subtext: 'Each section is a focused view — ops team can jump between contexts without page reloads.',
        targetSelector: '[data-tour="nav-tabs"]',
        position: 'bottom',
      },
      {
        id: 'cp1-kpi',
        title: 'Reception — 6 Live KPI Tiles',
        body: 'The landing section shows 6 real-time metrics: Total Shipments, Active, In Transit, Delivered, Delayed, and Vehicles In Fleet. All pulled from /api/stats which aggregates from the database on every request.',
        subtext: 'KpiCard.tsx renders each tile with animated trend arrows (up/down/neutral) and colour-coded borders.',
        targetSelector: '[data-tour="kpi-cards"]',
        position: 'bottom',
        navigateTo: 'reception',
      },
      {
        id: 'cp1-table',
        title: 'Bullpen — Shipment Table',
        body: 'The main operations view: a full shipment list with status badges, priority indicators, and inline actions. The SearchFilterBar lets dispatchers filter by status or search by tracking number, product, or destination in real time.',
        subtext: 'Data auto-refreshes every 10 seconds. PATCH /api/shipments/:id handles status updates without a page reload.',
        targetSelector: '[data-tour="shipment-table"]',
        position: 'top',
        navigateTo: 'bullpen',
        action: 'Navigate to the Bullpen tab to follow along.',
      },
      {
        id: 'cp1-modal',
        title: 'Shipment Detail Modal',
        body: 'Clicking any shipment opens a detail modal with the full 10-phase lifecycle timeline. Each status change is recorded in shipment_history with timestamps, coordinates, and notes.',
        subtext: 'Statuses: created → confirmed → packed → dispatched → in_transit → arrived_hub → out_for_delivery → delivered / exception / returned.',
        targetSelector: '[data-tour="shipment-table"]',
        position: 'top',
        navigateTo: 'bullpen',
        action: 'Click any row to open the shipment detail.',
      },
      {
        id: 'cp1-map',
        title: 'Live Tracking — Leaflet Map',
        body: 'The tracking view renders vehicle and shipment positions on an interactive Leaflet.js map. Vehicle markers update from /api/vehicles, shipment markers from /api/shipments. All coordinates are marked [SIMULATED] — no real GPS.',
        subtext: 'Map initialises only on the client (no SSR) using dynamic import to avoid Leaflet window errors.',
        navigateTo: 'tracking',
        action: 'Open the Live Tracking tab to see the map.',
        position: 'center',
      },
      {
        id: 'cp1-analytics',
        title: 'Conference Room — Analytics',
        body: '/api/analytics aggregates shipment data server-side: status breakdowns, priority distribution, top-5 route rankings by volume, and overall delivery success rate.',
        subtext: 'AnalyticsPanel.tsx renders horizontal progress bars and a route leaderboard — no chart library needed.',
        navigateTo: 'conference',
        action: 'Open the Conference Room tab.',
        position: 'center',
      },
      {
        id: 'cp1-bell',
        title: 'Notification Bell',
        body: 'The bell polls /api/notifications every 30 seconds and shows a live unread count badge. Notifications fire for: shipments that are delayed (overdue expected delivery), out-for-delivery, or just delivered.',
        subtext: 'The notification engine is fully server-side — no WebSocket or push subscription needed.',
        targetSelector: '[data-tour="notification-bell"]',
        position: 'bottom',
      },
      {
        id: 'cp1-db',
        title: 'The Database Abstraction',
        body: 'src/lib/db.ts exports a DbAdapter interface with query/queryOne/execute. Locally it drives better-sqlite3 (synchronous, file-based). On Vercel it auto-switches to @neondatabase/serverless with PostgreSQL-dialect SQL. Zero code changes between environments.',
        subtext: 'The SQLite adapter normalises $1→? placeholders, strips ::int casts, and replaces NOW() with datetime(\'now\') at runtime.',
        position: 'center',
      },
      {
        id: 'cp1-done',
        title: 'Checkpoint 1 Complete',
        body: 'That\'s the full CP1 scope: office-themed dashboard, live shipment tracking, Leaflet map, analytics, notifications, and a database layer that runs identically on SQLite and PostgreSQL.',
        subtext: 'Ready to see what Checkpoint 2 added? Hit the CP2 Tour button.',
        position: 'center',
      },
    ],
  },

  cp2: {
    id: 'cp2',
    name: 'Checkpoint 2',
    badge: 'CP2',
    color: '#1E3A5F',
    accent: '#60A5FA',
    steps: [
      {
        id: 'cp2-intro',
        title: 'Checkpoint 2 — Intelligence & Security',
        body: 'Three major additions: a full Auth & RBAC system, an Inventory Intelligence engine with ML-style forecasting, and the DevLens engineering inspection layer you\'re using right now.',
        subtext: 'JWT sessions · bcryptjs · 6 RBAC roles · inventory forecasting · restock recommendations · War Room',
        position: 'center',
      },
      {
        id: 'cp2-auth',
        title: 'Auth System — JWT + bcryptjs',
        body: 'Every route is now protected. Sessions are HS256 JWT tokens stored in an httpOnly cookie (sl_session, 8-hour expiry). Passwords are bcrypt-hashed (cost factor 10). The jose library handles JWT on the edge — no Node-only crypto.',
        subtext: 'The sign-out button top-right calls POST /api/auth/logout which clears the cookie and redirects to /login.',
        targetSelector: '[data-tour="logout-btn"]',
        position: 'bottom',
      },
      {
        id: 'cp2-rbac',
        title: '6 RBAC Roles',
        body: 'super_admin → admin → dispatch_manager → inventory_manager → viewer → demo. The can(role, permission) helper in src/lib/permissions.ts gates 11 permission keys: view_shipments, create_shipment, manage_shipments, view_analytics, view_vehicles, view_inventory, manage_inventory, view_notifications, view_users, manage_users, view_reports.',
        subtext: 'API routes check permissions server-side on every request — no client-side trust.',
        position: 'center',
      },
      {
        id: 'cp2-middleware',
        title: 'Route Protection Middleware',
        body: 'middleware.ts at the project root intercepts every request. Public prefixes (/login, /about, /team, /docs) pass through. Everything else requires a valid JWT cookie. Invalid sessions get the cookie deleted and are redirected to /login.',
        subtext: 'The middleware config matcher excludes _next/static and _next/image to avoid unnecessary JWT checks on static assets.',
        position: 'center',
      },
      {
        id: 'cp2-inventory-intro',
        title: 'Inventory Intelligence — The Stockroom',
        body: 'The 8th office section: a 5-tab inventory intelligence dashboard. 8 Quillmont SKUs (A4 Standard, A4 Premium, Legal Paper, Cardstock, Envelopes, Glossy Photo, Recycled Bond, Executive Letterhead) with realistic stock levels and lead times.',
        subtext: 'Navigate to the Stockroom tab in the main nav to explore it live.',
        navigateTo: 'stockroom',
        action: 'Click "Stockroom" in the navigation tabs above.',
        targetSelector: '[data-tour="nav-tabs"]',
        position: 'bottom',
      },
      {
        id: 'cp2-forecast',
        title: 'Forecasting Algorithm',
        body: 'The forecast is a Reorder Point model: daily_rate = total_outbound_last_30_days / 30. days_until_stockout = current_stock / daily_rate. reorder_point = safety_stock + (daily_rate × lead_time_days). If current_stock ≤ reorder_point, a recommendation fires.',
        subtext: 'Urgency levels: critical (days ≤ 3), high (days ≤ 7), medium (days ≤ 14), low (above 14 days). Check the Forecast tab in Stockroom.',
        navigateTo: 'stockroom',
        action: 'Open the Forecast tab inside Stockroom.',
        position: 'center',
      },
      {
        id: 'cp2-restock',
        title: 'Restock Recommendations',
        body: 'The Recommendations tab shows AI-generated reorder suggestions. Each recommendation shows: urgency badge, recommended quantity, days until stockout, current stock vs safety stock, and a human-readable reason.',
        subtext: 'Dispatchers can Approve (creates a reorder) or Dismiss (snoozes the alert). PATCH /api/inventory/restock/:id handles both.',
        navigateTo: 'stockroom',
        action: 'Open the Recommendations tab inside Stockroom.',
        position: 'center',
      },
      {
        id: 'cp2-warroom',
        title: 'War Room — Team Timeline',
        body: 'The /team page renders an animated simulation of the team\'s engineering timeline. 25 contribution events play back as a 4-desk War Room — Anuj, Chetana, Arpitha, Bhavana each get a desk that lights up when they commit.',
        subtext: 'Events are sourced from src/data/team-events.json — a static snapshot so the build never fails. Hit Play/Pause and adjust speed (0.5×–4×).',
        action: 'Open the War Room tab at the top of the page.',
        position: 'center',
      },
      {
        id: 'cp2-devlens',
        title: 'DevLens — Engineering Inspector',
        body: 'You\'re using it right now. Enable DevLens in Settings and hover over any UI element to see its registry entry: component name, file path, API endpoints it calls, the data shape it expects, and design decisions.',
        subtext: '35+ elements registered in src/lib/devlens/registry.ts. The Inspector Panel slides in from the right on click.',
        targetSelector: '[data-tour="settings-link"]',
        position: 'bottom',
        action: 'Go to Settings to toggle DevLens on, then hover any element.',
      },
      {
        id: 'cp2-done',
        title: 'Checkpoint 2 Complete',
        body: 'Auth layer protecting all routes. 8-SKU inventory system with shortage forecasting. 5-tab Stockroom UI. Restock recommendations with approve/dismiss. War Room team timeline. DevLens inspection mode.',
        subtext: 'The team delivered all of this in a single hackathon sprint. BEARS. BEETS. BATTLESTAR GALACTICA.',
        position: 'center',
      },
    ],
  },
};
