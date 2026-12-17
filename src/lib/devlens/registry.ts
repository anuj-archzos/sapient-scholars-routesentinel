import type { DevLensEntry } from './types';

const REGISTRY: Record<string, DevLensEntry> = {

  // ── KPI CARDS ──────────────────────────────────────────────────────────────

  'kpi-total-shipments': {
    id: 'kpi-total-shipments',
    name: 'Total Shipments KPI',
    shortDesc: 'Shows the total number of shipments across all statuses.',
    businessPurpose: 'Gives dispatch managers an at-a-glance count of all shipments in the system so they can gauge operational volume.',
    howItWorks: 'On dashboard load, the frontend requests GET /api/stats which runs a COUNT(*) aggregation on the shipments table. The result populates this card via React state.',
    componentFile: 'src/components/Dashboard.tsx',
    apiEndpoints: [{ method: 'GET', path: '/api/stats', purpose: 'Returns aggregated shipment counts', auth: 'Session cookie required', permission: 'view_shipments' }],
    dbTables: ['shipments'],
    requiredPermission: 'view_shipments',
    learningConcepts: ['SQL aggregation', 'REST API', 'React state management'],
    dataFlow: 'Dashboard mount → GET /api/stats → SELECT COUNT(*) FROM shipments → JSON response → React setState → KPI render',
  },

  'kpi-in-transit': {
    id: 'kpi-in-transit',
    name: 'In Transit KPI',
    shortDesc: 'Shows shipments currently in motion toward their destination.',
    businessPurpose: 'Operations teams need visibility into active shipments to plan driver schedules and anticipate delivery windows.',
    howItWorks: 'The stats API uses a CASE WHEN expression to count rows where status = "in_transit". The count refreshes every 10 seconds via setInterval in Dashboard.tsx.',
    componentFile: 'src/components/Dashboard.tsx',
    apiEndpoints: [{ method: 'GET', path: '/api/stats', purpose: 'Returns in_transit count', auth: 'Session cookie', permission: 'view_shipments' }],
    dbTables: ['shipments'],
    requiredPermission: 'view_shipments',
    learningConcepts: ['SQL CASE WHEN', 'Polling with setInterval', 'React hooks'],
    dataFlow: 'setInterval(10s) → GET /api/stats → SUM(CASE WHEN status=in_transit) → state update',
  },

  'kpi-delivered': {
    id: 'kpi-delivered',
    name: 'Delivered KPI',
    shortDesc: 'Count of shipments successfully delivered to their destination.',
    businessPurpose: 'Tracks fulfilment success. Managers use this to measure team performance and customer satisfaction.',
    howItWorks: 'Counted from the stats aggregation query. A shipment reaches "delivered" status when dispatch staff manually updates it via PATCH /api/shipments/[id].',
    componentFile: 'src/components/Dashboard.tsx',
    apiEndpoints: [
      { method: 'GET', path: '/api/stats', purpose: 'Returns delivered count', auth: 'Session cookie', permission: 'view_shipments' },
      { method: 'PATCH', path: '/api/shipments/[id]', purpose: 'Updates shipment status', auth: 'Session cookie', permission: 'update_shipment_status' },
    ],
    dbTables: ['shipments'],
    requiredPermission: 'view_shipments',
    learningConcepts: ['State machine pattern', 'HTTP PATCH method', 'SQL aggregation'],
  },

  'kpi-delayed': {
    id: 'kpi-delayed',
    name: 'Delayed KPI',
    shortDesc: 'Shows shipments that have missed their expected delivery window.',
    businessPurpose: 'Delayed shipments need immediate attention. This metric highlights operational failures requiring intervention.',
    howItWorks: 'Counts shipments with status = "delayed". The card uses a red colour scheme and downward trend indicator when count > 0, implemented via a trend prop in KpiCard.tsx.',
    componentFile: 'src/components/Dashboard.tsx',
    apiEndpoints: [{ method: 'GET', path: '/api/stats', purpose: 'Returns delayed count', auth: 'Session cookie', permission: 'view_shipments' }],
    dbTables: ['shipments'],
    requiredPermission: 'view_shipments',
    learningConcepts: ['Conditional rendering', 'UX traffic-light patterns'],
  },

  'kpi-vehicles-active': {
    id: 'kpi-vehicles-active',
    name: 'Vehicles Out KPI',
    shortDesc: 'Number of fleet vehicles currently assigned to active deliveries.',
    businessPurpose: 'Fleet utilisation tracking. Knowing how many vehicles are deployed helps managers plan remaining capacity.',
    howItWorks: 'The stats API counts distinct vehicle_id values on shipments with statuses dispatched, in_transit, or out_for_delivery.',
    componentFile: 'src/components/Dashboard.tsx',
    apiEndpoints: [{ method: 'GET', path: '/api/stats', purpose: 'Returns active vehicle count', auth: 'Session cookie', permission: 'view_shipments' }],
    dbTables: ['shipments', 'vehicles'],
    requiredPermission: 'view_shipments',
    learningConcepts: ['SQL COUNT DISTINCT', 'JOIN queries'],
    dataFlow: 'GET /api/stats → SELECT COUNT(DISTINCT vehicle_id) FROM shipments WHERE status IN (dispatched,in_transit)',
  },

  // ── NAVIGATION ──────────────────────────────────────────────────────────────

  'nav-reception': {
    id: 'nav-reception',
    name: 'Reception — Navigation',
    shortDesc: 'Dashboard landing area with KPIs and daily overview.',
    businessPurpose: 'First stop when entering the system — mirrors the front desk of Quillmont\'s Scranton office.',
    howItWorks: 'Clicking sets section state in Dashboard.tsx to "reception". React conditionally renders ReceptionSection. No API call is made — data was already loaded on mount.',
    componentFile: 'src/components/Dashboard.tsx',
    learningConcepts: ['Client-side routing without page reload', 'React state-driven rendering'],
  },

  'nav-bullpen': {
    id: 'nav-bullpen',
    name: 'Bullpen — Navigation',
    shortDesc: 'Team directory showing office staff with avatars.',
    businessPurpose: 'Visual reference for the fictional Quillmont Scranton team. Adds office identity to the application.',
    howItWorks: 'Static component — no API calls. STAFF array in Dashboard.tsx maps to avatar SVG assets in /assets/office/bullpen/avatars/.',
    componentFile: 'src/components/Dashboard.tsx',
    learningConcepts: ['Static data rendering', 'SVG asset organisation'],
  },

  'nav-manager': {
    id: 'nav-manager',
    name: "Manager's Office — Navigation",
    shortDesc: 'Executive operations report showing summary stats and high-priority shipments.',
    businessPurpose: 'Regional managers need a quick read on overall operations and urgent items without scrolling through full tables.',
    howItWorks: 'Renders ManagerSection which reuses the already-fetched shipments and stats state. Filters urgent/high-priority shipments in the client.',
    componentFile: 'src/components/Dashboard.tsx',
    learningConcepts: ['Client-side data filtering', 'React prop drilling'],
  },

  'nav-conference': {
    id: 'nav-conference',
    name: 'Conference Room — Navigation',
    shortDesc: 'Analytics charts and performance metrics.',
    businessPurpose: 'Teams review performance trends in the conference room. Delivery rate and status breakdown support planning meetings.',
    howItWorks: 'Renders ConferenceSection which includes AnalyticsPanel. The AnalyticsPanel fetches /api/analytics independently for detailed breakdown charts.',
    componentFile: 'src/components/Dashboard.tsx',
    apiEndpoints: [{ method: 'GET', path: '/api/analytics', purpose: 'Returns status/priority breakdown and delivery rate', auth: 'Session cookie', permission: 'view_analytics' }],
    dbTables: ['shipments'],
    learningConcepts: ['Data aggregation', 'Chart rendering', 'Component composition'],
  },

  'nav-stockroom': {
    id: 'nav-stockroom',
    name: 'Stockroom — Navigation',
    shortDesc: 'Inventory Intelligence — Checkpoint 2 feature.',
    businessPurpose: 'Warehouse managers monitor product stock levels, consumption rates and restock recommendations to prevent stockouts.',
    howItWorks: 'Renders StockroomSection which fetches four APIs in parallel: /api/inventory, /api/inventory/forecast, /api/inventory/restock, /api/inventory/movements.',
    componentFile: 'src/components/inventory/StockroomSection.tsx',
    apiEndpoints: [
      { method: 'GET', path: '/api/inventory', purpose: 'Products with forecast data', auth: 'Session cookie', permission: 'view_inventory' },
      { method: 'GET', path: '/api/inventory/forecast', purpose: 'Shortage predictions', auth: 'Session cookie', permission: 'view_forecast' },
      { method: 'GET', path: '/api/inventory/restock', purpose: 'Restock recommendations', auth: 'Session cookie', permission: 'view_inventory' },
      { method: 'GET', path: '/api/inventory/movements', purpose: 'Movement audit trail', auth: 'Session cookie', permission: 'view_inventory' },
    ],
    dbTables: ['inventory_products', 'inventory_movements', 'restock_recommendations'],
    learningConcepts: ['Parallel API calls with Promise.all', 'Inventory forecasting', 'Reorder point'],
  },

  'nav-dispatch': {
    id: 'nav-dispatch',
    name: 'Dispatch — Navigation',
    shortDesc: 'Full shipment management: create, search, filter, and update statuses.',
    businessPurpose: 'Dispatch managers create and manage shipments, assign vehicles and track the status lifecycle from creation to delivery.',
    howItWorks: 'Renders DispatchSection with ShipmentTable, SearchFilterBar, and modals for creating/viewing shipments. Calls /api/shipments with query params for filtering.',
    componentFile: 'src/components/Dashboard.tsx',
    apiEndpoints: [
      { method: 'GET', path: '/api/shipments', purpose: 'Fetches filtered shipment list', auth: 'Session cookie', permission: 'view_shipments' },
      { method: 'POST', path: '/api/shipments', purpose: 'Creates new shipment', auth: 'Session cookie', permission: 'create_shipment' },
      { method: 'PATCH', path: '/api/shipments/[id]', purpose: 'Updates shipment status', auth: 'Session cookie', permission: 'update_shipment_status' },
    ],
    dbTables: ['shipments', 'vehicles', 'shipment_history'],
    learningConcepts: ['RESTful CRUD', 'Query parameter filtering', 'Optimistic UI'],
  },

  'nav-tracking': {
    id: 'nav-tracking',
    name: 'Live Tracking — Navigation',
    shortDesc: 'Interactive map showing vehicle positions and shipment routes.',
    businessPurpose: 'Visual confirmation of where deliveries are. Managers can see active routes and estimated arrival paths.',
    howItWorks: 'Renders LiveMap component which uses Leaflet.js (OpenStreetMap tiles). Vehicle positions from /api/vehicles and shipment lat/lng from /api/shipments are plotted as markers.',
    componentFile: 'src/components/LiveMap.tsx',
    apiEndpoints: [
      { method: 'GET', path: '/api/vehicles', purpose: 'Returns vehicle positions', auth: 'Session cookie', permission: 'view_vehicles' },
      { method: 'GET', path: '/api/shipments', purpose: 'Returns shipment coordinates', auth: 'Session cookie', permission: 'view_shipments' },
    ],
    dbTables: ['vehicles', 'shipments'],
    learningConcepts: ['Leaflet.js', 'GeoJSON coordinates', 'Dynamic map rendering'],
  },

  // ── HEADER CONTROLS ────────────────────────────────────────────────────────

  'notification-bell': {
    id: 'notification-bell',
    name: 'Notification Bell',
    shortDesc: 'Shows alerts for delayed shipments and recent status changes.',
    businessPurpose: 'Operations staff need to be alerted to problems without constantly scanning the full shipment table.',
    howItWorks: 'NotificationBell.tsx fetches /api/notifications on mount and shows an unread count badge. Clicking opens a dropdown with recent events constructed from the shipment history.',
    componentFile: 'src/components/NotificationBell.tsx',
    apiEndpoints: [{ method: 'GET', path: '/api/notifications', purpose: 'Returns recent shipment events', auth: 'Session cookie', permission: 'view_notifications' }],
    dbTables: ['shipments', 'shipment_history'],
    requiredPermission: 'view_notifications',
    learningConcepts: ['Polling', 'Notification patterns', 'Badge UI'],
  },

  'logout-button': {
    id: 'logout-button',
    name: 'Sign Out Button',
    shortDesc: 'Ends the current user session and redirects to the login page.',
    businessPurpose: 'Security requirement — users must be able to terminate their session, especially on shared devices.',
    howItWorks: 'Calls POST /api/auth/logout which clears the sl_session httpOnly cookie server-side. The browser is then redirected to /login via window.location.href.',
    componentFile: 'src/components/LogoutButton.tsx',
    apiEndpoints: [{ method: 'POST', path: '/api/auth/logout', purpose: 'Clears session cookie', auth: 'No auth required (cookie is deleted)' }],
    learningConcepts: ['Session management', 'httpOnly cookies', 'CSRF considerations'],
    dataFlow: 'Click → POST /api/auth/logout → res.cookies.delete(sl_session) → redirect to /login',
  },

  // ── SHIPMENTS ──────────────────────────────────────────────────────────────

  'shipment-table': {
    id: 'shipment-table',
    name: 'Shipment Table',
    shortDesc: 'Full list of shipments with sortable columns and inline actions.',
    businessPurpose: 'The primary operational view for dispatch staff — shows all shipments with their current status, priority and routing information.',
    howItWorks: 'ShipmentTable.tsx receives the shipments array as props from Dashboard. The parent fetches /api/shipments with status and search query params. Clicking a row opens ShipmentModal for details.',
    componentFile: 'src/components/ShipmentTable.tsx',
    apiEndpoints: [{ method: 'GET', path: '/api/shipments', purpose: 'Fetches shipment list', auth: 'Session cookie', permission: 'view_shipments' }],
    dbTables: ['shipments', 'vehicles'],
    requiredPermission: 'view_shipments',
    learningConcepts: ['Table rendering', 'Prop drilling', 'Client-side filtering'],
  },

  'shipment-status-badge': {
    id: 'shipment-status-badge',
    name: 'Shipment Status Badge',
    shortDesc: 'Colour-coded label showing the current stage in the shipment lifecycle.',
    businessPurpose: 'Visual scanning — dispatch staff can instantly identify in-transit vs delivered vs delayed without reading full text.',
    howItWorks: 'A span element with dynamic background colour based on the status string. Status values: created, confirmed, packed, dispatched, in_transit, out_for_delivery, delivered, delayed, exception.',
    componentFile: 'src/components/ShipmentTable.tsx',
    dbTables: ['shipments'],
    learningConcepts: ['State machine', 'Status-driven UI', 'Conditional styles'],
  },

  'shipment-create-button': {
    id: 'shipment-create-button',
    name: 'New Shipment Button',
    shortDesc: 'Opens the form to create a new shipment record.',
    businessPurpose: 'Entry point for the shipment creation workflow. Dispatch managers fill in origin, destination, product and vehicle details.',
    howItWorks: 'Sets showCreate state to true in Dashboard, rendering CreateShipmentModal. On submit, the modal calls POST /api/shipments with the form data. A new tracking number is generated server-side.',
    componentFile: 'src/components/CreateShipmentModal.tsx',
    apiEndpoints: [{ method: 'POST', path: '/api/shipments', purpose: 'Creates shipment and returns new record', auth: 'Session cookie', permission: 'create_shipment' }],
    dbTables: ['shipments', 'shipment_history'],
    requiredPermission: 'create_shipment',
    learningConcepts: ['Modal patterns', 'Form handling', 'POST request body'],
    dataFlow: 'Click → modal open → form fill → POST /api/shipments → INSERT INTO shipments + shipment_history → response → table refresh',
  },

  'analytics-panel': {
    id: 'analytics-panel',
    name: 'Analytics Panel',
    shortDesc: 'Charts showing delivery rates, status breakdown and route performance.',
    businessPurpose: 'Managers need trend data to identify patterns, improve routing and report to leadership.',
    howItWorks: 'AnalyticsPanel.tsx independently fetches /api/analytics which runs GROUP BY queries on the shipments table. Results are rendered as bar charts using inline SVG.',
    componentFile: 'src/components/AnalyticsPanel.tsx',
    apiEndpoints: [{ method: 'GET', path: '/api/analytics', purpose: 'Returns grouped shipment analytics', auth: 'Session cookie', permission: 'view_analytics' }],
    dbTables: ['shipments'],
    requiredPermission: 'view_analytics',
    learningConcepts: ['SQL GROUP BY', 'Data visualisation', 'Inline SVG charts'],
    dataFlow: 'Component mount → GET /api/analytics → GROUP BY queries → JSON → SVG bar rendering',
  },

  'live-map': {
    id: 'live-map',
    name: 'Live Tracking Map',
    shortDesc: 'Interactive Leaflet map plotting vehicle positions and shipment routes.',
    businessPurpose: 'Geographic visibility into the delivery fleet. Confirms vehicles are on route and shows estimated paths.',
    howItWorks: 'LiveMap.tsx uses react-leaflet with OpenStreetMap tiles. No API key required. Shipment markers use lat/lng from the shipments table. Vehicle markers use current_lat/current_lng from vehicles table. Data is [SIMULATED] — no real GPS.',
    componentFile: 'src/components/LiveMap.tsx',
    apiEndpoints: [
      { method: 'GET', path: '/api/vehicles', purpose: 'Returns vehicle positions', auth: 'Session cookie', permission: 'view_vehicles' },
    ],
    dbTables: ['vehicles', 'shipments'],
    learningConcepts: ['Leaflet.js', 'React-Leaflet', 'GeoJSON', 'Map tiles'],
  },

  // ── STOCKROOM ─────────────────────────────────────────────────────────────

  'inventory-product-card': {
    id: 'inventory-product-card',
    name: 'Inventory Product Card',
    shortDesc: 'Shows stock level, location and risk status for a single product SKU.',
    businessPurpose: 'Warehouse managers need a quick overview of each product\'s health — stock level vs minimum thresholds.',
    howItWorks: 'ProductCard.tsx receives an InventoryProductWithForecast prop. The risk_level field (critical/warning/ok) is computed by the forecast API using safety_stock and reorder_point comparisons.',
    componentFile: 'src/components/inventory/ProductCard.tsx',
    apiEndpoints: [{ method: 'GET', path: '/api/inventory', purpose: 'Returns products with computed forecast fields', auth: 'Session cookie', permission: 'view_inventory' }],
    dbTables: ['inventory_products', 'inventory_movements'],
    requiredPermission: 'view_inventory',
    learningConcepts: ['Computed fields', 'Risk classification', 'Reorder point'],
  },

  'inventory-risk-level': {
    id: 'inventory-risk-level',
    name: 'Risk Level Indicator',
    shortDesc: 'Traffic-light indicator: critical (red), warning (amber), ok (green).',
    businessPurpose: 'Instant visual scanning of which products are at risk of running out before the next restock can arrive.',
    howItWorks: 'Computed server-side: critical if current_stock ≤ safety_stock; warning if current_stock ≤ reorder_point; ok otherwise. Formula in src/app/api/inventory/route.ts.',
    componentFile: 'src/app/api/inventory/route.ts',
    dbTables: ['inventory_products'],
    learningConcepts: ['Threshold-based classification', 'Safety stock', 'Reorder point calculation'],
    dataFlow: 'GET /api/inventory → computeForecast() → risk_level field → ProductCard render',
  },

  'inventory-days-stockout': {
    id: 'inventory-days-stockout',
    name: 'Days Until Stockout Forecast',
    shortDesc: 'Predicts how many days until a product runs out at the current consumption rate.',
    businessPurpose: 'Without this, warehouse managers only know current stock, not how long it will last. This converts a static number into actionable time remaining.',
    howItWorks: 'Formula: days_until_stockout = current_stock / daily_consumption_rate. The daily rate is calculated as: total outbound movements in last 30 days ÷ 30. Computed in computeForecast() in src/app/api/inventory/route.ts.',
    componentFile: 'src/app/api/inventory/route.ts',
    apiEndpoints: [{ method: 'GET', path: '/api/inventory', purpose: 'Returns days_until_stockout per product', auth: 'Session cookie', permission: 'view_inventory' }],
    dbTables: ['inventory_products', 'inventory_movements'],
    learningConcepts: ['Moving average', 'Inventory forecasting', 'Days-of-supply metric'],
    dataFlow: 'SUM(outbound movements last 30d) → ÷30 = daily_rate → current_stock ÷ daily_rate = days_until_stockout',
  },

  'inventory-reorder-point': {
    id: 'inventory-reorder-point',
    name: 'Reorder Point (ROP)',
    shortDesc: 'The stock threshold at which a replenishment order should be placed.',
    businessPurpose: 'If you wait until stock reaches zero, the warehouse runs dry during supplier lead time. The ROP ensures orders are placed early enough to avoid stockouts.',
    howItWorks: 'Formula: reorder_point = (daily_consumption_rate × lead_time_days) + safety_stock. When current_stock ≤ reorder_point, the product enters warning status. All inputs stored in inventory_products table.',
    componentFile: 'src/app/api/inventory/route.ts',
    dbTables: ['inventory_products'],
    learningConcepts: ['Reorder point formula', 'Lead time', 'Safety stock', 'Supply chain management'],
    dataFlow: '(daily_rate × lead_time_days) + safety_stock = ROP → compared to current_stock → risk_level',
  },

  'inventory-approve-restock': {
    id: 'inventory-approve-restock',
    name: 'Approve Restock Button',
    shortDesc: 'Confirms a restock recommendation and marks it as approved for ordering.',
    businessPurpose: 'Gives inventory managers explicit control — the system suggests, humans approve. This creates an audit trail of procurement decisions.',
    howItWorks: 'Calls PATCH /api/inventory/restock/[id] with status: "approved". The server validates the inventory_manager or higher role, then UPDATEs the restock_recommendations table. Requires approve_restock permission.',
    componentFile: 'src/components/inventory/StockroomSection.tsx',
    apiEndpoints: [{ method: 'PATCH', path: '/api/inventory/restock/[id]', purpose: 'Updates recommendation status', auth: 'Session cookie', permission: 'approve_restock' }],
    dbTables: ['restock_recommendations'],
    requiredPermission: 'approve_restock',
    learningConcepts: ['RBAC permission enforcement', 'HTTP PATCH', 'Approval workflows'],
    dataFlow: 'Click Approve → PATCH /api/inventory/restock/[id] → auth check → role check → UPDATE status=approved → load()',
  },

  'inventory-dismiss-restock': {
    id: 'inventory-dismiss-restock',
    name: 'Dismiss Restock Button',
    shortDesc: 'Rejects a restock recommendation, marking it as dismissed.',
    businessPurpose: 'Some recommendations may be inaccurate or already handled through other channels. Dismissal keeps the recommendations list clean.',
    howItWorks: 'Same PATCH endpoint as approve — just passes status: "dismissed". Requires the same approve_restock permission. The dismissed recommendation is excluded from pending counts.',
    componentFile: 'src/components/inventory/StockroomSection.tsx',
    apiEndpoints: [{ method: 'PATCH', path: '/api/inventory/restock/[id]', purpose: 'Sets status to dismissed', auth: 'Session cookie', permission: 'approve_restock' }],
    dbTables: ['restock_recommendations'],
    requiredPermission: 'approve_restock',
    learningConcepts: ['State machine', 'Soft delete pattern'],
  },

  'inventory-stock-adjust': {
    id: 'inventory-stock-adjust',
    name: 'Stock Adjustment',
    shortDesc: 'Manually adjust stock levels for inbound deliveries, corrections or returns.',
    businessPurpose: 'Physical inventory never perfectly matches digital records. Manual adjustments reconcile discrepancies from deliveries, damage or counting errors.',
    howItWorks: 'StockAdjustModal.tsx opens on click. On submit, calls POST /api/inventory/movements with movement_type (inbound/outbound/adjustment/return), quantity, and notes. The server updates current_stock via a computed UPDATE.',
    componentFile: 'src/components/inventory/StockAdjustModal.tsx',
    apiEndpoints: [{ method: 'POST', path: '/api/inventory/movements', purpose: 'Records a stock movement and updates current_stock', auth: 'Session cookie', permission: 'adjust_inventory' }],
    dbTables: ['inventory_products', 'inventory_movements'],
    requiredPermission: 'adjust_inventory',
    learningConcepts: ['Audit trail pattern', 'Inventory reconciliation', 'Transaction-like operations'],
  },

  'inventory-movements': {
    id: 'inventory-movements',
    name: 'Movement History',
    shortDesc: 'Audit log of all inbound, outbound, adjustment and return events per product.',
    businessPurpose: 'Provides a complete audit trail for each product. Required for reconciliation, loss investigation and consumption rate calculation.',
    howItWorks: 'Fetches /api/inventory/movements which queries the inventory_movements table with a JOIN to inventory_products for the product name. Used to calculate the daily_consumption_rate for forecasting.',
    componentFile: 'src/components/inventory/StockroomSection.tsx',
    apiEndpoints: [{ method: 'GET', path: '/api/inventory/movements', purpose: 'Returns paginated movement history', auth: 'Session cookie', permission: 'view_inventory' }],
    dbTables: ['inventory_movements', 'inventory_products'],
    learningConcepts: ['Audit log pattern', 'JOIN queries', 'Moving average calculation'],
  },

  // ── AUTHENTICATION ─────────────────────────────────────────────────────────

  'login-form': {
    id: 'login-form',
    name: 'Login Form',
    shortDesc: 'The entry gate to The Schrute Logistics — email and password authentication.',
    businessPurpose: 'All operational data is sensitive. Authentication ensures only authorised Quillmont personnel access the system.',
    howItWorks: 'LoginForm.tsx (a client component) submits credentials to POST /api/auth/login. The server queries the users table, verifies the password with bcrypt.compare(), and issues a signed JWT stored in an httpOnly cookie.',
    componentFile: 'src/app/login/LoginForm.tsx',
    apiEndpoints: [{ method: 'POST', path: '/api/auth/login', purpose: 'Validates credentials and issues session cookie', auth: 'No prior auth needed' }],
    dbTables: ['users'],
    learningConcepts: ['JWT authentication', 'bcrypt password hashing', 'httpOnly cookies', 'Session management'],
    dataFlow: 'Form submit → POST /api/auth/login → SELECT FROM users → bcrypt.compare() → SignJWT → Set-Cookie: sl_session → redirect /',
  },

  'login-email': {
    id: 'login-email',
    name: 'Email Input',
    shortDesc: 'Email address field — used to identify the user account.',
    businessPurpose: 'Email serves as the unique account identifier. Looked up case-insensitively in the users table.',
    howItWorks: 'Controlled React input. The value is lowercased before being sent to the API (email = String(email).toLowerCase()). SQL query uses exact match: WHERE email = $1.',
    componentFile: 'src/app/login/LoginForm.tsx',
    dbTables: ['users'],
    learningConcepts: ['Controlled components', 'Case-insensitive lookup', 'Input validation'],
  },

  'login-password': {
    id: 'login-password',
    name: 'Password Field',
    shortDesc: 'Password entry — verified against the stored bcrypt hash.',
    businessPurpose: 'Passwords are never stored in plaintext. bcryptjs hashes them with a cost factor of 10, making brute-force attacks computationally expensive.',
    howItWorks: 'The plain password is sent over HTTPS to the server. bcrypt.compare(password, hash) is called in the login route. If it returns false, a generic "Invalid credentials" error is returned to prevent user enumeration.',
    componentFile: 'src/app/login/LoginForm.tsx',
    dbTables: ['users'],
    learningConcepts: ['bcrypt hashing', 'Cost factor', 'Timing-safe comparison', 'User enumeration prevention'],
  },

  'login-submit': {
    id: 'login-submit',
    name: 'Sign In Button',
    shortDesc: 'Submits credentials to the auth API and starts a session.',
    businessPurpose: 'Initiates the full authentication flow. Disables itself during the request to prevent duplicate submissions.',
    howItWorks: 'On click, sets loading=true, makes the fetch call, reads the response. On success, redirects to /. On failure, displays the error message from the API response. Uses window.location.href (not Next.js router) to trigger a full reload clearing any stale state.',
    componentFile: 'src/app/login/LoginForm.tsx',
    learningConcepts: ['Loading states', 'Error handling', 'Form submission UX'],
  },

  // ── ADMIN ─────────────────────────────────────────────────────────────────

  'admin-role-dropdown': {
    id: 'admin-role-dropdown',
    name: 'Role Change Dropdown',
    shortDesc: 'Assigns a new role to a user account, changing their permissions.',
    businessPurpose: 'Access control is role-based. When an employee changes responsibilities, their system access needs updating without creating a new account.',
    howItWorks: 'The select element updates local pendingChanges state. When Save is clicked, PATCH /api/admin/users is called with { userId, role }. The server validates that the requester has manage_users permission and that they\'re not demoting themselves.',
    componentFile: 'src/app/admin/users/UserManagerClient.tsx',
    apiEndpoints: [{ method: 'PATCH', path: '/api/admin/users', purpose: 'Updates user role', auth: 'Session cookie', permission: 'manage_users' }],
    dbTables: ['users'],
    requiredPermission: 'manage_users',
    learningConcepts: ['RBAC', 'Principle of least privilege', 'Optimistic updates'],
  },

  'admin-active-toggle': {
    id: 'admin-active-toggle',
    name: 'Active/Inactive Toggle',
    shortDesc: 'Enables or disables a user account without deleting it.',
    businessPurpose: 'When staff leave, their account should be deactivated (not deleted) to preserve audit trails while blocking access.',
    howItWorks: 'Sends PATCH /api/admin/users with { userId, is_active }. The login route checks if (!user.is_active) and returns 401 "Invalid credentials" — the same error as a wrong password, to avoid revealing that the account exists.',
    componentFile: 'src/app/admin/users/UserManagerClient.tsx',
    apiEndpoints: [{ method: 'PATCH', path: '/api/admin/users', purpose: 'Toggles user active status', auth: 'Session cookie', permission: 'manage_users' }],
    dbTables: ['users'],
    requiredPermission: 'manage_users',
    learningConcepts: ['Soft disable vs hard delete', 'User enumeration prevention', 'Audit trail preservation'],
  },

  'admin-save-user': {
    id: 'admin-save-user',
    name: 'Save User Button',
    shortDesc: 'Commits pending role and status changes to the database.',
    businessPurpose: 'Explicit save prevents accidental changes — changes are staged locally before being written to the database.',
    howItWorks: 'Only visible when a row has pending changes. Calls PATCH /api/admin/users. On success, updates local users state and clears pendingChanges for that row.',
    componentFile: 'src/app/admin/users/UserManagerClient.tsx',
    apiEndpoints: [{ method: 'PATCH', path: '/api/admin/users', purpose: 'Persists user changes', auth: 'Session cookie', permission: 'manage_users' }],
    dbTables: ['users'],
    requiredPermission: 'manage_users',
    learningConcepts: ['Optimistic updates', 'Staged changes pattern'],
  },

  // ── SETTINGS ───────────────────────────────────────────────────────────────

  'settings-devlens-toggle': {
    id: 'settings-devlens-toggle',
    name: 'Dev Read Mode Toggle',
    shortDesc: 'Enables DevLens — interactive engineering inspection for every UI element.',
    businessPurpose: 'Allows judges, developers and new team members to explore the engineering behind the application without modifying any data.',
    howItWorks: 'Calls DevLensContext.toggle() which flips the enabled boolean and persists it to localStorage under the key "devlens_enabled". When enabled, all Inspectable wrapper components activate their hover and click inspection behaviours.',
    componentFile: 'src/app/settings/SettingsClient.tsx',
    learningConcepts: ['React Context', 'localStorage persistence', 'Feature flag pattern'],
    dataFlow: 'Toggle click → useDevLens().toggle() → localStorage.setItem → context re-render → all Inspectable components activate',
  },

  'settings-appearance': {
    id: 'settings-appearance',
    name: 'Appearance Settings',
    shortDesc: 'Visual preferences including theme selection (light mode currently active).',
    businessPurpose: 'User comfort and accessibility. Dark mode support is planned for a future release.',
    howItWorks: 'Settings are stored in localStorage. Currently only light theme is fully implemented, using the Quillmont Paper Co. design tokens defined in src/app/globals.css.',
    componentFile: 'src/app/settings/SettingsClient.tsx',
    learningConcepts: ['CSS custom properties', 'Theme switching', 'localStorage persistence'],
  },
};

export function getEntry(id: string): DevLensEntry | undefined {
  return REGISTRY[id];
}

export function getAllEntries(): DevLensEntry[] {
  return Object.values(REGISTRY);
}

export default REGISTRY;
