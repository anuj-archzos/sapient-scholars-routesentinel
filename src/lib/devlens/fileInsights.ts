export interface FileInsight {
  purpose: string;
  tech: string[];
  apis?: string[];
  decisions?: string[];
  contributor: string;
  checkpoint: 'cp1' | 'cp2' | 'both' | 'infra';
  lines?: string;
}

const INSIGHTS: Record<string, FileInsight> = {
  'src/lib/db.ts': {
    purpose: 'Dual-mode database adapter — SQLite locally, Neon PostgreSQL on Vercel. Auto-detects which driver to use based on the DATABASE_URL env var.',
    tech: ['better-sqlite3', '@neondatabase/serverless', 'DbAdapter interface', 'Generic query<T>'],
    decisions: [
      'isNeon() checks if DATABASE_URL starts with postgres:// — zero config needed',
      'SQLite normalises $1→?, ::int casts stripped, NOW()→datetime(\'now\') at runtime',
      'Singleton _adapter prevents re-initialising the DB on every request',
      'Neon seed uses pre-hashed bcrypt strings — plaintext passwords never touch the codebase',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp1',
    lines: '514',
  },
  'src/lib/auth.ts': {
    purpose: 'JWT session utilities — createSession(), verifySession(), getSession(). Uses jose for Edge-compatible HS256 tokens stored as httpOnly cookies.',
    tech: ['jose', 'HS256 JWT', 'Next.js cookies()', 'httpOnly cookie'],
    decisions: [
      'jose chosen over jsonwebtoken because middleware.ts runs at the Edge — Node crypto is unavailable there',
      '8-hour session expiry balances demo usability with security',
      'AUTH_SECRET falls back to a dev string — Vercel env var required for production security',
      'cookies() is async in Next.js 15 — always awaited',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '47',
  },
  'src/lib/permissions.ts': {
    purpose: 'RBAC permission map — 11 permission keys mapped to allowed roles. can(role, permission) helper used in every API route and page.',
    tech: ['RBAC', 'TypeScript union types', 'Permission matrix'],
    decisions: [
      '11 permissions: view_shipments, create_shipment, manage_shipments, view_analytics, view_vehicles, view_inventory, manage_inventory, view_notifications, view_users, manage_users, view_reports',
      '6 roles: super_admin > admin > dispatch_manager > inventory_manager > viewer > demo',
      'Permissions are checked server-side on every request — no client-side trust',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '29',
  },
  'middleware.ts': {
    purpose: 'Next.js Edge middleware — intercepts every request, verifies the JWT cookie, redirects unauthenticated users to /login, returns 401 JSON for unauthenticated API calls.',
    tech: ['Next.js Edge Runtime', 'jose jwtVerify', 'NextResponse.redirect', 'cookie manipulation'],
    decisions: [
      'Runs at the Edge — zero cold start, verifies JWT before the request even reaches the serverless function',
      'Public prefixes bypass auth: /login, /about, /team, /docs, /judges, /dev-ultra',
      'API routes get 401 JSON; page routes get a redirect — different UX for each consumer',
      'Invalid session cookie is deleted on redirect — prevents infinite redirect loops',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '56',
  },
  'src/components/Dashboard.tsx': {
    purpose: 'Main application shell — 8-section office-themed navigation, header with tour triggers, data polling, and section rendering. The single component judges interact with most.',
    tech: ['React client component', 'useCallback polling', 'Custom devlens:navigate event', 'data-tour attributes'],
    apis: ['/api/shipments', '/api/stats', '/api/vehicles'],
    decisions: [
      '8 sections map to real Dunder Mifflin office spaces — themed navigation',
      '10s polling interval for live data without WebSocket complexity',
      'devlens:navigate custom event lets the tour system navigate sections without prop drilling',
      'data-tour attributes on key elements let TourOverlay spotlight them',
    ],
    contributor: 'Anuj Dwivedi + Bhavana Srinivas',
    checkpoint: 'both',
    lines: '550+',
  },
  'src/app/api/shipments/route.ts': {
    purpose: 'Core shipments CRUD — GET (list with status/search filters), POST (create new shipment). Auth-guarded with view_shipments and create_shipment permissions.',
    tech: ['force-dynamic', 'NextRequest query params', 'getSession', 'can() RBAC', 'uuid v4'],
    apis: ['GET /api/shipments?status=&search=', 'POST /api/shipments'],
    decisions: [
      'force-dynamic prevents Next.js from caching GET responses — always reads live DB data',
      'Search uses ILIKE (Postgres) normalised to LIKE by SQLite adapter',
      'Returns 401 for unauthenticated, 403 for wrong role, 200 for success',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp1',
    lines: '90+',
  },
  'src/app/api/stats/route.ts': {
    purpose: 'Dashboard KPI aggregation — counts total, active, in_transit, delivered, delayed shipments and vehicles_active. Used by the Reception section KPI tiles.',
    tech: ['force-dynamic', 'SQL aggregation', 'COUNT with WHERE'],
    apis: ['GET /api/stats'],
    decisions: [
      'Single endpoint aggregates 5 shipment counts + vehicle count — one round trip instead of 6',
      'Delayed = status IN (in_transit, dispatched) AND expected_delivery < NOW()',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp1',
    lines: '40',
  },
  'src/app/api/analytics/route.ts': {
    purpose: 'Server-side analytics aggregation — status breakdown, priority distribution, top-5 route rankings, delivery success rate. Powers the Conference Room section.',
    tech: ['force-dynamic', 'GROUP BY SQL', 'COUNT aggregation'],
    apis: ['GET /api/analytics'],
    decisions: [
      'All aggregation happens server-side — sending raw rows to the client for JS aggregation would be wasteful',
      'No chart library used: data is shaped as percentages and ordered lists, rendered as CSS progress bars',
    ],
    contributor: 'Anuj Dwivedi + Arpitha V',
    checkpoint: 'cp1',
    lines: '60+',
  },
  'src/app/api/notifications/route.ts': {
    purpose: 'Polling-based notification engine — returns delayed shipments, out-for-delivery, and recently delivered events from the last 2 hours.',
    tech: ['force-dynamic', 'SQL datetime comparison', '30s poll from client'],
    apis: ['GET /api/notifications'],
    decisions: [
      'Polling every 30s chosen over WebSockets — Vercel Serverless cannot hold persistent connections',
      'Only returns events from the last 2 hours — prevents stale notifications from accumulating',
    ],
    contributor: 'Bhavana Srinivas',
    checkpoint: 'cp1',
    lines: '50+',
  },
  'src/app/api/inventory/forecast/route.ts': {
    purpose: 'Reorder Point forecasting algorithm — calculates days_until_stockout and urgency for each SKU based on 30-day consumption history.',
    tech: ['force-dynamic', 'ROP formula', 'SQL window over 30 days', 'urgency classification'],
    apis: ['GET /api/inventory/forecast'],
    decisions: [
      'ROP formula: daily_rate = outbound_30days / 30, reorder_point = safety_stock + (daily_rate × lead_time_days)',
      'Urgency levels: critical ≤3 days, high ≤7 days, medium ≤14 days, low >14 days',
      'Deterministic algorithm — no ML, fully explainable to judges and warehouse staff',
    ],
    contributor: 'Arpitha V',
    checkpoint: 'cp2',
    lines: '80+',
  },
  'src/app/api/inventory/restock/route.ts': {
    purpose: 'Restock recommendation management — GET lists active recommendations, PATCH approves or dismisses them.',
    tech: ['force-dynamic', 'PATCH endpoint', 'status state machine'],
    apis: ['GET /api/inventory/restock', 'PATCH /api/inventory/restock/:id'],
    decisions: [
      'Status transitions: pending → approved or dismissed (one-way, no undo)',
      'Requires manage_inventory permission — only inventory_manager and above',
    ],
    contributor: 'Arpitha V',
    checkpoint: 'cp2',
    lines: '60+',
  },
  'src/app/api/auth/login/route.ts': {
    purpose: 'Login endpoint — validates email/password, compares bcrypt hash, creates JWT session cookie on success.',
    tech: ['bcryptjs compare', 'jose createSession', 'httpOnly Set-Cookie', 'timing-safe comparison'],
    apis: ['POST /api/auth/login'],
    decisions: [
      'bcryptjs.compare() is timing-safe — prevents timing attacks on password comparison',
      'Returns same 401 message for missing user and wrong password — prevents username enumeration',
      'Updates last_login timestamp on success for audit trail',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '62',
  },
  'src/app/api/auth/logout/route.ts': {
    purpose: 'Logout endpoint — deletes the JWT session cookie by setting it with maxAge=0.',
    tech: ['Set-Cookie maxAge=0', 'NextResponse cookies'],
    apis: ['POST /api/auth/logout'],
    decisions: ['Cookie deletion via maxAge=0 is the standard httpOnly cookie logout pattern — JS cannot touch httpOnly cookies directly'],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '8',
  },
  'src/components/LogoutButton.tsx': {
    purpose: 'Client-side logout button — POSTs to /api/auth/logout then redirects to /login via router.push.',
    tech: ['use client', 'useRouter', 'fetch POST'],
    apis: ['POST /api/auth/logout'],
    decisions: ['Client component required because it uses useRouter — server components cannot navigate'],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '35',
  },
  'src/components/KpiCard.tsx': {
    purpose: 'Animated KPI metric tile — displays a value, label, icon, colour, and optional trend arrow (up/down/neutral).',
    tech: ['CSS transition', 'SVG trend arrows', 'Quillmont design tokens'],
    decisions: [
      'Trend arrows are pure CSS triangles — no icon library dependency',
      'Colour is passed as a CSS custom property value for token consistency',
    ],
    contributor: 'Arpitha V',
    checkpoint: 'cp1',
    lines: '50+',
  },
  'src/components/NotificationBell.tsx': {
    purpose: '30-second polling notification bell — shows unread count badge, slides down a panel with recent exception events.',
    tech: ['useEffect setInterval', 'useState for panel', 'CSS slide animation'],
    apis: ['/api/notifications'],
    decisions: [
      '30s interval is a balance — fast enough to feel real-time, slow enough to not overwhelm the serverless function',
      'Unread count resets when the panel is opened',
    ],
    contributor: 'Bhavana Srinivas',
    checkpoint: 'cp1',
    lines: '100+',
  },
  'src/components/LiveMap.tsx': {
    purpose: 'Leaflet.js interactive map — renders vehicle markers and shipment origin/destination pins on an OpenStreetMap tile layer.',
    tech: ['react-leaflet', 'dynamic import (SSR disabled)', 'OpenStreetMap tiles', 'custom SVG markers'],
    apis: ['/api/vehicles', '/api/shipments'],
    decisions: [
      'dynamic import with ssr:false required — Leaflet references window on import, crashes SSR',
      'OpenStreetMap tiles need no API key — safe for public repos',
      'All positions marked [SIMULATED] in the UI — no real GPS data',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp1',
    lines: '150+',
  },
  'src/components/inventory/StockroomSection.tsx': {
    purpose: '5-tab inventory predictor UI — Overview, Products, Forecast, Recommendations, Movements. The CP2 deliverable for inventory intelligence.',
    tech: ['Tab state machine', 'REST data fetching', 'Conditional render per tab'],
    apis: ['/api/inventory', '/api/inventory/forecast', '/api/inventory/restock', '/api/inventory/movements'],
    decisions: [
      '5 tabs mirror a real warehouse manager\'s mental model — overview first, then drill down',
      'Each tab fetches its own data lazily — no waterfall on page load',
      'Approve/dismiss calls PATCH and re-fetches recommendations for optimistic UX',
    ],
    contributor: 'Bhavana Srinivas',
    checkpoint: 'cp2',
    lines: '400+',
  },
  'src/app/login/LoginForm.tsx': {
    purpose: 'Quillmont-themed login form — email/password fields, loading state, error display. POSTs to /api/auth/login and redirects to / on success.',
    tech: ['use client', 'useState for form state', 'fetch POST', 'useRouter.push'],
    apis: ['POST /api/auth/login'],
    decisions: [
      'Client component for form interactivity — no server action needed for a simple login form',
      'Error displayed inline below the form — no toast library dependency',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '204',
  },
  'src/app/team/page.tsx': {
    purpose: 'War Room page — passes static team events JSON to WarRoomClient for the animated 4-desk contribution timeline.',
    tech: ['Static JSON import', 'No fetch at build time', 'Server component'],
    decisions: [
      'Static JSON import instead of API fetch — previous fetch-at-build-time caused Vercel prerender crash',
      'Server component (no use client) — data is passed as props to the client animation component',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '20',
  },
  'src/app/team/WarRoomClient.tsx': {
    purpose: 'Animated War Room — 4 contributor desks light up as events play back. Play/pause/speed controls, event log, and module colour-coding.',
    tech: ['use client', 'useInterval playback engine', 'CSS desk animations', 'module colour map'],
    decisions: [
      'Playback speed 0.5×–4× via configurable interval — judges can fast-forward through the timeline',
      'Each contributor has a unique desk SVG and colour — immediately readable at a glance',
      '25 events covering both checkpoints — a complete engineering narrative',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '556',
  },
  'src/data/team-events.json': {
    purpose: 'Static snapshot of 25 team contribution events used by the War Room. Manually updated when new features are added.',
    tech: ['JSON', 'resolveJsonModule: true in tsconfig'],
    decisions: [
      'Static file instead of live GitHub API — API fetch during Vercel build caused prerender crash (URL doesn\'t exist yet during build)',
      'Each event has: id, timestamp, contributor, type, title, module, description, why',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '28',
  },
  'src/lib/devlens/registry.ts': {
    purpose: 'DevLens metadata registry — 35+ UI element entries with component name, file path, API endpoints, data shape, and design decisions for the inspector panel.',
    tech: ['Static registry pattern', 'TypeScript const array', 'DevLensEntry interface'],
    decisions: [
      'Static registry is simpler than runtime introspection — no React internals needed',
      'Registry entries are keyed by component id, matched by Inspectable wrapper',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '489',
  },
  'src/lib/devlens/tours.ts': {
    purpose: 'CP1 and CP2 guided tour step definitions — title, body, target CSS selector, navigation action, and subtext for each step.',
    tech: ['Static data', 'CSS selector targeting', 'Custom devlens:navigate event'],
    decisions: [
      'Steps reference CSS selectors (data-tour attributes) — no React ref passing needed',
      'navigateTo field dispatches devlens:navigate CustomEvent which Dashboard listens to',
      '10 CP1 steps, 10 CP2 steps — covers every major feature',
    ],
    contributor: 'Arpitha V',
    checkpoint: 'cp2',
    lines: '130',
  },
  'src/components/devlens/TourOverlay.tsx': {
    purpose: 'Guided tour UI — full-screen dark overlay with spotlight highlight on target element, step card with progress dots, prev/next controls, and keyboard navigation.',
    tech: ['Fixed positioning', 'getBoundingClientRect spotlight', 'CSS box-shadow highlight', 'KeyboardEvent listener'],
    decisions: [
      'Spotlight uses a fixed div positioned over the target bounding rect — simpler than clip-path, works with any element',
      'Polls element position every 300ms so highlight tracks dynamic layout shifts',
      'Arrow keys + Enter advance steps — keyboard-friendly for presenter mode',
    ],
    contributor: 'Arpitha V',
    checkpoint: 'cp2',
    lines: '220',
  },
  'src/app/judges/page.tsx': {
    purpose: 'Comprehensive judge brief — tech stack rationale, CP1/CP2 deliverables, per-person contributions, architecture decisions Q&A, demo account list. Publicly accessible (no auth).',
    tech: ['Static server component', 'No data fetching', 'Inline styles for portability'],
    decisions: [
      'Static page — no DB calls, renders instantly even if the database is unavailable',
      'Added to middleware PUBLIC_PREFIXES so judges can access without logging in first',
    ],
    contributor: 'Chetana Umashankar',
    checkpoint: 'cp2',
    lines: '240',
  },
  'src/app/about/page.tsx': {
    purpose: 'Quillmont Paper Co. company page — fictional backstory, 8 department cards, project context, and team introduction. Public, no auth required.',
    tech: ['Static server component', 'Quillmont design tokens'],
    decisions: ['Public route — judges and visitors can read the company context before logging in'],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '292',
  },
  'src/app/settings/page.tsx': {
    purpose: 'Settings page — DevLens toggle, session information, links to Dev-Ultra and admin panel.',
    tech: ['Server component + client SettingsClient', 'getSession server-side', 'localStorage for DevLens state'],
    decisions: ['getSession() called server-side so session data is available for initial render without a client fetch'],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '300+',
  },
  'src/app/dev-ultra/DevUltraClient.tsx': {
    purpose: 'VS Code-like source explorer — file tree sidebar, tabbed editor with custom syntax highlighting, Architecture tab rendering ARCHITECTURE.md.',
    tech: ['Custom tokenizer (no Prism)', 'CSS modules for editor theme', 'fetch /api/dev-ultra/file', 'CSS Dark+ palette'],
    apis: ['/api/dev-ultra/files', '/api/dev-ultra/file'],
    decisions: [
      'No Prism.js — custom character-by-character tokenizer keeps bundle size zero',
      'CSS modules for the editor pane — avoids Tailwind class conflicts with code display',
      'Architecture tab fetches ARCHITECTURE.md and renders Mermaid diagram annotations',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '592',
  },
  'src/app/api/dev-ultra/file/route.ts': {
    purpose: 'Secure file reading endpoint — validates path is within allowed directories, reads file content, returns language for syntax highlighting.',
    tech: ['force-dynamic', 'Path traversal prevention', 'fs.readFileSync', 'allowlist pattern'],
    apis: ['GET /api/dev-ultra/file?path=src/...'],
    decisions: [
      'Path must start with src/, public/, or be a root-level .md/.json/.ts/.tsx — rejects ../ traversal',
      'Returns { content, language } — language inferred from extension',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '51',
  },
  'src/app/layout.tsx': {
    purpose: 'Root layout — wraps every page in DevLensProvider context, renders InspectorPanel and DevLensBanner so they persist across navigation.',
    tech: ['Server component', 'DevLensWrapper client boundary', 'Next.js metadata export'],
    decisions: [
      'DevLensWrapper creates the client boundary — layout itself stays a server component for metadata handling',
      'InspectorPanel and DevLensBanner rendered here so they persist as the user navigates between sections',
    ],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '36',
  },
  'src/app/not-found.tsx': {
    purpose: 'Quillmont-themed 404 page — "Shipment Not Found" with tracking number humour and a link back to the dashboard.',
    tech: ['Server component', 'Quillmont design tokens'],
    decisions: ['Custom 404 maintains the brand immersion — judges see the Quillmont theme even on error pages'],
    contributor: 'Arpitha V',
    checkpoint: 'cp2',
    lines: '104',
  },
  'src/app/error.tsx': {
    purpose: 'Global error boundary — catches unhandled runtime errors, shows a friendly Quillmont-themed error UI with Try Again and Go Home actions.',
    tech: ['use client', 'Error boundary props (error, reset)', 'useEffect for error logging'],
    decisions: ['Must be a client component — Next.js error.tsx requires it for the reset() callback to work'],
    contributor: 'Arpitha V',
    checkpoint: 'cp2',
    lines: '103',
  },
  'src/app/admin/users/page.tsx': {
    purpose: 'User management page — lists all system users, allows super_admin to change roles and toggle active status. Protected to admin and above.',
    tech: ['Server component auth check', 'getSession + can()', 'UserManagerClient for mutations'],
    apis: ['GET /api/admin/users', 'PATCH /api/admin/users'],
    decisions: ['Auth check at server component level — 403 redirect before any HTML is sent'],
    contributor: 'Anuj Dwivedi',
    checkpoint: 'cp2',
    lines: '68',
  },
};

export function getFileInsight(path: string): FileInsight | null {
  return INSIGHTS[path] ?? null;
}

export function getAllInsightPaths(): string[] {
  return Object.keys(INSIGHTS);
}
