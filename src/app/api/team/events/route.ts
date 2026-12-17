export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getMergedPRs, getAllCommits } from '@/lib/github';
import { LOGIN_MAP } from '@/lib/team';

export interface ContributionEvent {
  id: string;
  timestamp: string;
  contributor: string;
  type: 'pr' | 'commit';
  prNumber?: number;
  commitSha?: string;
  title: string;
  htmlUrl: string;
  module: string;
  description: string;
  why: string;
}

// Fallback events derived from verified checkpoint data
const FALLBACK_EVENTS: ContributionEvent[] = [
  { id: 'f01', timestamp: '2026-01-10T08:30:00Z', contributor: 'anuj', type: 'commit', title: 'Initial project setup — Next.js 15 + TypeScript + Tailwind', htmlUrl: '#', module: 'Foundation', description: 'Bootstrapped project structure, tsconfig, ESLint, Tailwind with Quillmont design tokens', why: 'Establishes the foundation every team member builds on — zero-config local dev environment' },
  { id: 'f02', timestamp: '2026-01-10T10:15:00Z', contributor: 'anuj', type: 'commit', title: 'Dual-mode DB adapter — SQLite + Neon PostgreSQL', htmlUrl: '#', module: 'Database Layer', description: 'src/lib/db.ts: DbAdapter interface, SQLite normalises $1→?, ::int strips, NOW()→datetime()', why: 'Single codebase runs against SQLite locally and Neon on Vercel without any code changes' },
  { id: 'f03', timestamp: '2026-01-10T11:00:00Z', contributor: 'chetana', type: 'commit', title: 'Inventory schema design — 3-table data model', htmlUrl: '#', module: 'Database Layer', description: 'inventory_products, inventory_movements, restock_recommendations tables for SQLite + Neon', why: 'Enables the entire inventory intelligence feature set — no schema = no data = no forecasting' },
  { id: 'f04', timestamp: '2026-01-10T12:30:00Z', contributor: 'anuj', type: 'commit', title: 'Quillmont office theme — full CSS design token system', htmlUrl: '#', module: 'Office Theme', description: '--qp-green, --qp-beige, --qp-charcoal, 7-section office navigation, paper textures', why: 'The visual identity that makes this feel like a real Quillmont Paper Co. operations platform' },
  { id: 'f05', timestamp: '2026-01-10T13:00:00Z', contributor: 'arpitha', type: 'commit', title: 'KpiCard.tsx — metric tile with trend indicator', htmlUrl: '#', module: 'Analytics', description: 'Animated value tile with up/down/neutral trend arrows and colour-coded borders', why: 'Reception section now shows 6 live KPIs — total, active, in-transit, delivered, delayed, vehicles' },
  { id: 'f06', timestamp: '2026-01-10T13:45:00Z', contributor: 'bhavana', type: 'commit', title: 'SearchFilterBar.tsx — text search + status chips + result count', htmlUrl: '#', module: 'Notifications & Search', description: 'Tracking number / customer / destination search, quick-filter chips, More dropdown, live count', why: 'Operations team can find any shipment instantly across hundreds of records' },
  { id: 'f07', timestamp: '2026-01-10T14:30:00Z', contributor: 'anuj', type: 'commit', title: '10-phase shipment lifecycle + all API routes', htmlUrl: '#', module: 'Shipment Tracking', description: '/api/shipments, /api/vehicles, /api/stats — full CRUD with status history tracking', why: 'Core data layer enabling every other team member to build UI features against real endpoints' },
  { id: 'f08', timestamp: '2026-01-10T15:00:00Z', contributor: 'chetana', type: 'commit', title: 'ShipmentTimeline.tsx — vertical event timeline', htmlUrl: '#', module: 'Shipment Tracking', description: 'Coloured status dots, timestamps, coordinates, notes — most recent event gets glowing dot', why: 'Ops team can see the full journey of any shipment at a glance, not just current status' },
  { id: 'f09', timestamp: '2026-01-10T15:30:00Z', contributor: 'arpitha', type: 'commit', title: '/api/analytics — status breakdown, routes, delivery rates', htmlUrl: '#', module: 'Analytics', description: 'Aggregates shipment data into priority distributions, top-5 route rankings, delivery rates', why: 'Management can see operational performance without opening individual shipment records' },
  { id: 'f10', timestamp: '2026-01-10T16:15:00Z', contributor: 'bhavana', type: 'commit', title: 'NotificationBell.tsx — 30-second live poll with unread badge', htmlUrl: '#', module: 'Notifications & Search', description: '/api/notifications returns delayed, OFD and recently-delivered events; bell shows unread count', why: 'Real-time exception awareness — dispatchers see problems as soon as they occur' },
  { id: 'f11', timestamp: '2026-01-10T17:00:00Z', contributor: 'chetana', type: 'commit', title: 'ARCHITECTURE.md — 5 Mermaid diagrams', htmlUrl: '#', module: 'Documentation', description: 'System overview, DB ERD, request flow, component tree, deployment topology', why: 'Every reviewer and judge can understand the full system architecture in 5 minutes' },
  { id: 'f12', timestamp: '2026-01-10T18:00:00Z', contributor: 'arpitha', type: 'commit', title: 'AnalyticsPanel.tsx — progress bars + route leaderboard', htmlUrl: '#', module: 'Analytics', description: 'Horizontal progress bars, route rankings, priority tiles, on-time percentage', why: 'Conference Room section now has a live analytics dashboard without leaving the app' },
  { id: 'f13', timestamp: '2026-01-11T09:00:00Z', contributor: 'anuj', type: 'commit', title: 'Neon database integration — fixed @neondatabase/serverless API break', htmlUrl: '#', module: 'Database Layer', description: 'sql() → sql.query() fix, Vercel env vars, production deployment pipeline', why: 'Without this fix every production API call would have silently failed — blocked the entire team' },
  { id: 'f14', timestamp: '2026-01-11T09:45:00Z', contributor: 'chetana', type: 'commit', title: 'Inventory seed data — 8 Quillmont SKUs + 19 movements', htmlUrl: '#', module: 'Database Layer', description: 'A4/A3 paper, envelopes, binders — realistic stock levels, thresholds, lead times', why: 'Forecasting algorithm needs real historical movements to generate meaningful predictions' },
  { id: 'f15', timestamp: '2026-01-11T10:30:00Z', contributor: 'arpitha', type: 'commit', title: '/api/inventory forecast — Reorder Point shortage predictions', htmlUrl: '#', module: 'Inventory Intelligence', description: 'daily_rate × lead_time + safety_stock → days_until_stockout, critical/warning/ok classification', why: 'Tells warehouse managers exactly which SKUs will stock out before they can reorder in time' },
  { id: 'f16', timestamp: '2026-01-11T11:15:00Z', contributor: 'arpitha', type: 'commit', title: '/api/inventory/restock — structured recommendations with approve/dismiss', htmlUrl: '#', module: 'Inventory Intelligence', description: 'Urgency levels, recommended quantities, human-readable reasoning, PATCH approve/dismiss', why: 'Warehouse team can act on AI recommendations without any developer intervention' },
  { id: 'f17', timestamp: '2026-01-11T12:00:00Z', contributor: 'bhavana', type: 'commit', title: 'StockroomSection.tsx — 5-tab inventory predictor dashboard', htmlUrl: '#', module: 'Inventory Intelligence', description: 'Overview, Products, Forecast, Recommendations, Movements — all 5 tabs fully wired to APIs', why: 'Checkpoint 2 deliverable — complete UI for the inventory intelligence system' },
  { id: 'f18', timestamp: '2026-01-11T13:00:00Z', contributor: 'bhavana', type: 'commit', title: 'ProductCard, ForecastRow, StockAdjustModal components', htmlUrl: '#', module: 'Inventory Intelligence', description: 'Stock level cards with risk badges, shortage prediction rows, manual adjustment modal', why: 'Operations team can inspect and manually correct stock levels without backend access' },
  { id: 'f19', timestamp: '2026-01-11T14:00:00Z', contributor: 'anuj', type: 'commit', title: 'Auth system — JWT (jose) + bcryptjs + 6 RBAC roles', htmlUrl: '#', module: 'Auth & Security', description: 'httpOnly cookie sessions, middleware route protection, 11 permission keys, can() helper', why: 'Security layer required for production — prevents unauthorised access to sensitive logistics data' },
  { id: 'f20', timestamp: '2026-01-11T15:00:00Z', contributor: 'anuj', type: 'commit', title: 'Login page + demo accounts seeded in SQLite and Neon', htmlUrl: '#', module: 'Auth & Security', description: '6 role accounts: Michael Scott, Dwight, Jim, Darryl, Pam, Ryan — same creds on local and prod', why: 'Judges and demos can log in on Vercel with the same credentials as local development' },
  { id: 'f21', timestamp: '2026-01-11T16:00:00Z', contributor: 'anuj', type: 'commit', title: 'Quillmont About page + War Room team profiles', htmlUrl: '#', module: 'Team Pages', description: 'Company history, 8 department cards, team member profiles with technical deep dives', why: 'Judges get full context on the fictional company and each team member\'s technical contributions' },
  { id: 'f22', timestamp: '2026-01-11T17:00:00Z', contributor: 'bhavana', type: 'commit', title: 'Dashboard.tsx — Stockroom as 8th navigation section', htmlUrl: '#', module: 'Inventory Intelligence', description: 'Integrated inventory predictor into the main office navigation alongside 7 other sections', why: 'Inventory is now a first-class citizen in the ops dashboard, not a separate app' },
  { id: 'f23', timestamp: '2026-01-11T17:45:00Z', contributor: 'anuj', type: 'commit', title: 'DevLens — developer education overlay system', htmlUrl: '#', module: 'Developer Tools', description: 'Inspectable wrapper, InspectorPanel drawer, 35+ registry entries with real API metadata', why: 'Judges can explore the engineering behind any UI element without reading source code' },
  { id: 'f24', timestamp: '2026-01-11T18:30:00Z', contributor: 'chetana', type: 'commit', title: 'README redesign — full project documentation', htmlUrl: '#', module: 'Documentation', description: 'Architecture overview, checkpoint summaries, deployment guide, team credits', why: 'First impression for every judge and reviewer — must communicate the full scope clearly' },
  { id: 'f25', timestamp: '2026-01-11T19:00:00Z', contributor: 'anuj', type: 'commit', title: 'Settings page + War Room animated simulation', htmlUrl: '#', module: 'Developer Tools', description: 'DevLens toggle, account management, Dev-Ultra explorer link, War Room playback engine', why: 'Wraps up the full developer experience layer for the final demo presentation' },
];

function mapContributor(login: string | null, authorName?: string): string | null {
  if (login && LOGIN_MAP[login]) return LOGIN_MAP[login];
  if (authorName) {
    const l = authorName.toLowerCase();
    if (l.includes('anuj')) return 'anuj';
    if (l.includes('arpitha')) return 'arpitha';
    if (l.includes('chetana')) return 'chetana';
    if (l.includes('bhavana')) return 'bhavana';
    if (l.includes('archzos')) return 'anuj';
  }
  return null;
}

function classifyModule(text: string): string {
  const t = text.toLowerCase();
  if (t.includes('auth') || t.includes('login') || t.includes('jwt') || t.includes('rbac') || t.includes('session') || t.includes('password')) return 'Auth & Security';
  if (t.includes('inventory') || t.includes('stockroom') || t.includes('restock') || t.includes('forecast') || t.includes('product') || t.includes('movement')) return 'Inventory Intelligence';
  if (t.includes('shipment') || t.includes('dispatch') || t.includes('tracking') || t.includes('timeline')) return 'Shipment Tracking';
  if (t.includes('analytic') || t.includes('kpi') || t.includes('stats') || t.includes('chart')) return 'Analytics';
  if (t.includes('db') || t.includes('database') || t.includes('schema') || t.includes('neon') || t.includes('sqlite') || t.includes('seed') || t.includes('migration')) return 'Database Layer';
  if (t.includes('theme') || t.includes('quillmont') || t.includes('design') || t.includes('css') || t.includes('token') || t.includes('style')) return 'Office Theme';
  if (t.includes('deploy') || t.includes('vercel') || t.includes('ci') || t.includes('build') || t.includes('config')) return 'Deployment';
  if (t.includes('notification') || t.includes('search') || t.includes('filter') || t.includes('alert')) return 'Notifications & Search';
  if (t.includes('war room') || t.includes('team') || t.includes('about') || t.includes('readme')) return 'Team Pages';
  if (t.includes('devlens') || t.includes('dev-ultra') || t.includes('settings') || t.includes('inspector')) return 'Developer Tools';
  if (t.includes('architect') || t.includes('diagram') || t.includes('doc')) return 'Documentation';
  return 'Foundation';
}

export async function GET() {
  const [prs, commits] = await Promise.all([getMergedPRs(), getAllCommits()]);

  const events: ContributionEvent[] = [];
  const seen = new Set<string>();

  for (const pr of prs) {
    const contributor = mapContributor(pr.user.login, pr.user.login);
    if (!contributor) continue;
    const id = `pr-${pr.number}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const bodyFirst = pr.body?.split('\n').find(l => l.trim().length > 10) ?? '';
    events.push({
      id,
      timestamp: pr.merged_at ?? pr.created_at,
      contributor,
      type: 'pr',
      prNumber: pr.number,
      title: pr.title,
      htmlUrl: pr.html_url,
      module: classifyModule(pr.title + ' ' + (pr.body ?? '')),
      description: bodyFirst || pr.title,
      why: `PR #${pr.number} merged — ${pr.labels.map(l => l.name).join(', ') || 'feature addition'}`,
    });
  }

  // Also add non-PR commits not covered by PRs
  for (const c of commits) {
    const contributor = mapContributor(c.author?.login ?? null, c.commit.author.name);
    if (!contributor) continue;
    const sha7 = c.sha.slice(0, 7);
    const id = `commit-${sha7}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const msg = c.commit.message.split('\n')[0];
    events.push({
      id,
      timestamp: c.commit.author.date,
      contributor,
      type: 'commit',
      commitSha: sha7,
      title: msg,
      htmlUrl: c.html_url,
      module: classifyModule(msg),
      description: msg,
      why: 'Direct commit to branch',
    });
  }

  events.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const useLive = events.length >= 3;

  return NextResponse.json(
    {
      events: useLive ? events : FALLBACK_EVENTS,
      dataSource: useLive ? 'github_live' : 'fallback_snapshot',
      fetchedAt: new Date().toISOString(),
      totalEvents: useLive ? events.length : FALLBACK_EVENTS.length,
    },
    { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } }
  );
}
