export const FOLDER_META: Record<string, { description: string; purpose: string }> = {
  'src': { description: 'Application source code', purpose: 'All TypeScript/React application code lives here' },
  'src/app': { description: 'Next.js App Router pages and API routes', purpose: 'Each folder becomes a URL route. page.tsx = page, route.ts = API endpoint' },
  'src/app/api': { description: 'API route handlers', purpose: 'Server-side endpoints. Next.js treats each route.ts here as an HTTP handler' },
  'src/app/api/auth': { description: 'Authentication endpoints', purpose: 'login, logout, and me endpoints that manage JWT sessions via httpOnly cookies' },
  'src/app/api/shipments': { description: 'Shipment CRUD API', purpose: 'GET/POST for shipment list, PATCH for status updates via /api/shipments/[id]' },
  'src/app/api/inventory': { description: 'Inventory management API', purpose: 'Products, movements, forecasting, and restock recommendation endpoints' },
  'src/app/api/admin': { description: 'Admin-only API routes', purpose: 'User management endpoints requiring manage_users or view_users permission' },
  'src/app/api/dev-ultra': { description: 'Dev-Ultra workspace API', purpose: 'Password-protected endpoints that serve safe project file content for the Dev-Ultra explorer' },
  'src/app/login': { description: 'Login page', purpose: 'Unauthenticated entry point. Server component + client form' },
  'src/app/about': { description: 'About Quillmont page', purpose: 'Company info, department overview and system architecture — public, no auth required' },
  'src/app/team': { description: 'War Room team pages', purpose: 'Interactive team profiles, contribution timeline, and decisions log with live GitHub PR data' },
  'src/app/settings': { description: 'Application settings', purpose: 'User preferences including DevLens toggle, appearance, and account info' },
  'src/app/admin': { description: 'Admin pages', purpose: 'User management UI — accessible to super_admin and admin roles only' },
  'src/app/dev-ultra': { description: 'Dev-Ultra workspace', purpose: 'VS Code-inspired code explorer with engineering explanations. Password-protected.' },
  'src/components': { description: 'Reusable React components', purpose: 'Shared UI components used across multiple pages' },
  'src/components/inventory': { description: 'Inventory UI components', purpose: 'Checkpoint 2 components: ProductCard, ForecastRow, StockAdjustModal, StockroomSection' },
  'src/components/devlens': { description: 'DevLens inspection components', purpose: 'Inspectable wrapper, InspectorPanel drawer, and DevLensBanner for the DevLens feature' },
  'src/lib': { description: 'Shared library code', purpose: 'Database adapter, authentication, permissions, team data, and DevLens registry' },
  'src/lib/devlens': { description: 'DevLens metadata and context', purpose: 'Registry of inspectable UI elements, React context, and TypeScript types for DevLens' },
  'src/types': { description: 'TypeScript type definitions', purpose: 'Shared interfaces for Shipment, Vehicle, DashboardStats, and inventory types' },
  'public/assets': { description: 'Static assets served directly', purpose: 'SVGs, icons, branding assets. Served at /assets/* in the browser' },
  'public/assets/branding': { description: 'Quillmont brand assets', purpose: 'Logo variants, favicon, design tokens, banner SVGs' },
  'public/assets/icons': { description: 'UI icons', purpose: 'SVG icons for navigation buttons, KPI cards, and department indicators' },
};

export function getFolderMeta(path: string) {
  return FOLDER_META[path] ?? null;
}
