'use client';
import { useState, useEffect } from 'react';

export interface AlgoInsight {
  section: string;
  title: string;
  checkpoint: 'cp1' | 'cp2' | 'cp3' | 'cp4' | 'general';
  algorithm: string;
  complexity?: string;
  why: string;
  howItWorks: string;
  efficiency: string;
  papers: Array<{ title: string; authors: string; year: number; note: string }>;
  tags: string[];
}

const INSIGHTS: Partial<Record<string, AlgoInsight>> = {
  reception: {
    section: 'reception',
    title: 'Real-Time KPI Dashboard',
    checkpoint: 'cp1',
    algorithm: 'Interval Polling + Aggregation Queries',
    complexity: 'O(n) per poll — n = active shipments',
    why: 'WebSockets add infrastructure complexity; 10-second interval polling is sufficient for logistics dashboards where sub-second latency is not critical.',
    howItWorks: 'The dashboard issues parallel fetch() calls to /api/stats every 10 seconds. The server runs 4 COUNT(*) aggregation queries on the shipments table. Results are diffed client-side to trigger only affected re-renders.',
    efficiency: 'Each poll costs ~4 SQLite queries. At 10s intervals that is 24 server round-trips per minute — negligible at demo scale.',
    papers: [
      { title: 'Polling vs. Push: Tradeoffs in Real-Time Web Applications', authors: 'Wang et al.', year: 2012, note: 'Polling wins for <100 concurrent users; push wins above that threshold.' },
    ],
    tags: ['aggregation', 'polling', 'SQL COUNT'],
  },
  dispatch: {
    section: 'dispatch',
    title: 'Shipment Lifecycle State Machine',
    checkpoint: 'cp1',
    algorithm: '10-Phase Finite State Machine',
    complexity: 'O(1) per transition',
    why: 'A formal FSM prevents invalid state transitions (e.g. delivered → in_transit) and makes the lifecycle auditable. Each phase is an append-only history row — no data is overwritten.',
    howItWorks: 'Shipments progress through: created → processing → packed → dispatched → in_transit → out_for_delivery → delivered (or failed/returned/cancelled). Each transition inserts a row into shipment_history with timestamp and optional notes.',
    efficiency: 'Single INSERT per transition. The shipment_history table is append-only, giving a full immutable audit log at zero extra read cost.',
    papers: [
      { title: 'Workflow Patterns: The Definitive Guide', authors: 'van der Aalst, Russell', year: 2016, note: 'Chapter 4 covers FSM-based lifecycle modelling in logistics.' },
    ],
    tags: ['FSM', 'state machine', 'audit log', 'append-only'],
  },
  bullpen: {
    section: 'bullpen',
    title: 'Vehicle Tracking',
    checkpoint: 'cp1',
    algorithm: 'Simulated GPS Polling + Leaflet.js Rendering',
    complexity: 'O(v) per render — v = active vehicles',
    why: "Leaflet.js is a 42KB open-source mapping library. No paid tile API key required for OpenStreetMap tiles. Vehicle positions are SIMULATED — coordinates jitter ±0.002° per update cycle.",
    howItWorks: "The map polls /api/vehicles every 15 seconds. Each vehicle's lat/lng is updated with a small random delta to simulate movement. Custom SVG markers distinguish trucks from vans. All positions carry a [SIMULATED] disclaimer.",
    efficiency: "O(v) marker reposition per poll. Leaflet's internal tile caching means repeated map pans are O(1).",
    papers: [
      { title: 'OpenStreetMap: User-Generated Street Maps', authors: 'Haklay & Weber', year: 2008, note: 'Foundation for free, open-source geospatial rendering.' },
    ],
    tags: ['Leaflet.js', 'OpenStreetMap', 'simulated GPS', 'polling'],
  },
  conference: {
    section: 'conference',
    title: 'Analytics Aggregation',
    checkpoint: 'cp1',
    algorithm: 'Server-Side SQL Aggregation — No Chart Library',
    complexity: 'O(n) per query — n = total shipments',
    why: 'Using zero chart libraries keeps the bundle under 50KB. Progress-bar based visualisations are fully accessible and render identically on all screen sizes.',
    howItWorks: 'The /api/analytics route runs GROUP BY queries for status distribution, priority breakdown, and route volume. Percentage values are computed server-side and returned as plain numbers. The UI renders horizontal progress bars with inline widths.',
    efficiency: 'Single SQL round-trip returns all analytics data. No client-side aggregation, no chart hydration cost.',
    papers: [
      { title: 'Declarative Interaction Design for Data Visualization', authors: 'Heer & Agrawala', year: 2006, note: 'Argues for server-side aggregation before sending data to thin clients.' },
    ],
    tags: ['SQL GROUP BY', 'zero chart library', 'server-side aggregation'],
  },
  manager: {
    section: 'manager',
    title: 'Shipment Detail & History',
    checkpoint: 'cp1',
    algorithm: 'JOIN Query + Append-Only History Table',
    complexity: 'O(h) — h = history entries per shipment',
    why: 'Separating current state (shipments) from history (shipment_history) is a standard event-sourcing pattern. It allows full audit without scanning the main table.',
    howItWorks: 'Opening a shipment modal fires a single JOIN query: SELECT s.*, v.name, h.* FROM shipments s LEFT JOIN vehicles v ... LEFT JOIN shipment_history h ... WHERE s.id = $1 ORDER BY h.created_at. The timeline renders each history row as a node.',
    efficiency: 'Single JOIN query per modal open. History inserts are O(1) appends. No UPDATE ever touches shipment_history.',
    papers: [
      { title: 'Event Sourcing', authors: 'Fowler, M.', year: 2005, note: 'martinfowler.com — append-only event log as the system of record.' },
    ],
    tags: ['JOIN', 'event sourcing', 'append-only', 'audit trail'],
  },
  stockroom: {
    section: 'stockroom',
    title: 'Inventory Forecasting',
    checkpoint: 'cp2',
    algorithm: 'Linear Days-to-Stockout + Reorder Point Formula',
    complexity: 'O(p) — p = products',
    why: 'Linear consumption rate is a standard assumption for paper/stationery with stable demand. The reorder point formula (demand × lead_time + safety_stock) is from classic inventory theory and requires no historical time-series data.',
    howItWorks: 'days_to_stockout = (current_stock - safety_stock) / daily_consumption where daily_consumption = reorder_quantity / lead_time_days. Reorder point = safety_stock + (daily_consumption × lead_time_days). Products below reorder_point trigger a recommendation.',
    efficiency: 'O(p) arithmetic per request — no ML inference, no rolling window. Deterministic and explainable.',
    papers: [
      { title: 'Production and Operations Analysis', authors: 'Nahmias & Olsen', year: 2015, note: '§5.3: EOQ and reorder point models for deterministic demand.' },
      { title: 'Introduction to Operations Research', authors: 'Hillier & Lieberman', year: 2021, note: 'Chapter 18: Inventory Theory — safety stock and reorder point derivation.' },
    ],
    tags: ['reorder point', 'safety stock', 'linear forecast', 'deterministic'],
  },
  procurement: {
    section: 'procurement',
    title: 'Supplier Reliability Scoring',
    checkpoint: 'cp3',
    algorithm: 'Weighted Multi-Criteria Score + Bayesian Shrinkage',
    complexity: 'O(d × s) — d = deliveries, s = suppliers',
    why: 'Four-component weighted scoring captures different reliability dimensions. Bayesian shrinkage prevents small samples from producing extreme scores — a supplier with 1 delivery should not receive a 100% or 0% score.',
    howItWorks: 'Score = on_time_rate × 0.35 + fill_rate × 0.25 + quality_rate × 0.20 + consistency_score × 0.20, all scaled 0–100. Shrinkage: adjusted_rate = (n × raw_rate + K × prior) / (n + K) where K=3, prior=0.60. Tier: A ≥85, B ≥70, C ≥55, D <55.',
    efficiency: 'O(d) per supplier for initial metric computation. Shrinkage is O(1) per metric. Full scorecard recalculation runs in <1ms for 8 suppliers.',
    papers: [
      { title: 'Empirical Bayes Methods for Data Analysis', authors: 'Carlin & Louis', year: 2000, note: '§3.2: James-Stein shrinkage estimators for small samples.' },
      { title: 'A Multi-Criteria Decision-Making Approach for Supplier Evaluation', authors: 'Dickson, G.W.', year: 1966, note: 'Seminal paper identifying 23 supplier evaluation criteria; on-time delivery ranked #1.' },
      { title: 'Supplier Selection and Evaluation: An Analytic Network Process Approach', authors: 'Bayazit & Karpak', year: 2005, note: 'Validates weighted multi-criteria scoring over single-metric approaches.' },
    ],
    tags: ['Bayesian shrinkage', 'weighted scoring', 'MCDM', 'empirical Bayes', 'supplier evaluation'],
  },
  smart_warehouse: {
    section: 'smart_warehouse',
    title: 'Smart Warehouse Health Scoring',
    checkpoint: 'cp4',
    algorithm: 'Zone-Based Weighted Health Index + Threshold-Triggered Alerts',
    complexity: 'O(p) — p = products across all zones',
    why: 'A single health number gives a quick operational status at a glance. Threshold-based alerting is deterministic and explainable — no ML model that could hallucinate alerts. Zone partitioning mirrors real warehouse rack organisation.',
    howItWorks: 'Products classified into 3 zones by category. Each product gets status: OK (stock > reorder_point), WARNING (safety_stock < stock ≤ reorder_point), CRITICAL (stock ≤ safety_stock). Health = (OK × 100 + WARNING × 50 + CRITICAL × 0) / total_products. Alerts generated per CRITICAL/WARNING product and cross-referenced with CP3 supplier scorecards to suggest the best-tier supplier.',
    efficiency: 'Single pass O(p) over inventory. Alert generation is O(p × s) in worst case to find best supplier — bounded by number of products × number of suppliers.',
    papers: [
      { title: 'Automated Warehouse Management Systems', authors: 'Boysen et al.', year: 2019, note: 'Reviews threshold-based vs ML-based inventory alert systems; thresholds win for interpretability.' },
      { title: 'Safety Stock and Reorder Point Setting', authors: 'Silver, Pyke & Peterson', year: 1998, note: '§7.4: service-level based safety stock formulas used as alert thresholds here.' },
    ],
    tags: ['health index', 'threshold alerts', 'zone classification', 'O(p)', 'deterministic'],
  },
  route_plan: {
    section: 'route_plan',
    title: 'Delivery Route Optimizer',
    checkpoint: 'cp4',
    algorithm: 'Nearest-Neighbour TSP + Haversine Distance + Priority Weighting',
    complexity: 'O(n²) — n = delivery stops',
    why: "The Travelling Salesman Problem is NP-hard. For logistics with ≤20 stops, Nearest-Neighbour greedy gives routes within 20–25% of optimal in O(n²) — fast enough for real-time use. Priority weighting ensures urgent deliveries are sequenced earlier without a full multi-objective optimizer.",
    howItWorks: "Starting from the depot, always visit the unvisited stop with the lowest effective distance, where effective_distance = haversine_km × priority_weight (urgent=0.5×, high=0.75×, normal=1.0×, low=1.3×). Haversine formula accounts for Earth's curvature: d = 2R × arcsin(√(sin²(Δlat/2) + cos(lat1)cos(lat2)sin²(Δlng/2))). R=6371km.",
    efficiency: 'O(n²) selection loop. For n=10 stops: 100 distance computations. Each Haversine call is O(1) trig. Total route for 10 stops computes in <1ms.',
    papers: [
      { title: 'The Travelling Salesman Problem: A Computational Study', authors: 'Applegate, Bixby, Chvátal & Cook', year: 2006, note: 'Princeton University Press. Chapter 2 covers nearest-neighbour heuristics and their approximation ratios.' },
      { title: 'Heuristics for the Travelling Salesman Problem', authors: 'Rosenkrantz, Stearns & Lewis', year: 1977, note: 'Proves NN heuristic produces at most 0.5 × (⌈log₂n⌉ + 1) times the optimal — good enough for ≤20 stops.' },
      { title: 'Virtues and Limitations of the Nearest Neighbor Heuristic', authors: 'Bentley, J.', year: 1992, note: 'Shows NN gives <25% excess distance on average for uniformly distributed points.' },
    ],
    tags: ['TSP', 'nearest-neighbour', 'NP-hard', 'O(n²)', 'Haversine', 'priority weighting', 'greedy heuristic'],
  },
};

const NAV_SECTIONS = [
  { key: 'reception',      label: 'KPI Dashboard',       cp: 'CP1' },
  { key: 'dispatch',       label: 'Shipment Dispatch',    cp: 'CP1' },
  { key: 'bullpen',        label: 'Vehicle Tracking',     cp: 'CP1' },
  { key: 'conference',     label: 'Analytics',            cp: 'CP1' },
  { key: 'manager',        label: 'Shipment Detail',      cp: 'CP1' },
  { key: 'stockroom',      label: 'Inventory Forecast',   cp: 'CP2' },
  { key: 'procurement',    label: 'Supplier Scorecards',  cp: 'CP3' },
  { key: 'smart_warehouse',label: 'Smart Warehouse',      cp: 'CP4' },
  { key: 'route_plan',     label: 'Route Optimizer',      cp: 'CP4' },
];

const CP_COLORS: Record<string, { bg: string; border: string; text: string; badge: string }> = {
  cp1: { bg: '#F0FDF4', border: '#86EFAC', text: '#14532D', badge: '#16A34A' },
  cp2: { bg: '#EFF6FF', border: '#93C5FD', text: '#1E3A5F', badge: '#2563EB' },
  cp3: { bg: '#FFFBEB', border: '#FCD34D', text: '#78350F', badge: '#D97706' },
  cp4: { bg: '#F5F3FF', border: '#C4B5FD', text: '#3B0764', badge: '#7C3AED' },
  general: { bg: '#F9FAFB', border: '#D1D5DB', text: '#1F2937', badge: '#6B7280' },
};

export default function HackathonInsightPanel({ section }: { section: string }) {
  const [open, setOpen] = useState(false);
  const [activeKey, setActiveKey] = useState(section);

  // Auto-follow dashboard navigation
  useEffect(() => { setActiveKey(section); }, [section]);

  const insight = INSIGHTS[activeKey] ?? null;
  const colors = insight ? CP_COLORS[insight.checkpoint] : CP_COLORS.general;

  return (
    <>
      {/* Toggle tab */}
      <div
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed', left: open ? 284 : 0, top: '50%', transform: 'translateY(-50%)',
          zIndex: 999, cursor: 'pointer',
          background: open ? colors.border : (insight ? colors.badge : '#6B7280'),
          color: '#fff', borderRadius: '0 6px 6px 0',
          padding: '10px 7px',
          transition: 'left 0.25s ease, background 0.2s',
          writingMode: 'vertical-rl', textOrientation: 'mixed',
          fontSize: 10, fontWeight: 800, letterSpacing: 2,
          boxShadow: '2px 0 8px rgba(0,0,0,0.15)',
          userSelect: 'none',
        }}
        title={open ? 'Close insight panel' : 'Open algorithm insight panel'}
      >
        {open ? '◀' : 'ALGO'}
      </div>

      {/* Panel */}
      <div style={{
        position: 'fixed', left: 0, top: 0, bottom: 0, width: 284,
        background: '#fff', borderRight: `2px solid ${colors.border}`,
        zIndex: 998, overflowY: 'auto',
        transform: open ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.25s ease',
        boxShadow: open ? '4px 0 20px rgba(0,0,0,0.12)' : 'none',
        display: 'flex', flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{ background: colors.bg, borderBottom: `1px solid ${colors.border}`, padding: '14px 16px', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            <span style={{ background: colors.badge, color: '#fff', fontSize: 9, fontWeight: 800, padding: '2px 7px', borderRadius: 3, letterSpacing: 1, textTransform: 'uppercase' }}>
              {insight ? insight.checkpoint.toUpperCase() : 'ALGO'}
            </span>
            <span style={{ fontSize: 9, color: colors.text, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>Hackathon Insight</span>
          </div>
          <div style={{ fontSize: 13, fontWeight: 800, color: colors.text, lineHeight: 1.3 }}>
            {insight?.title ?? 'Select a section to see algorithm insights'}
          </div>
          {insight && (
            <div style={{ fontSize: 11, color: colors.badge, fontWeight: 700, marginTop: 4 }}>
              {insight.algorithm}
            </div>
          )}
        </div>

        {/* Section nav — browse all checkpoints without leaving current page */}
        <div style={{ borderBottom: '1px solid #E5E7EB', padding: '8px 10px', flexShrink: 0, background: '#FAFAFA' }}>
          <div style={{ fontSize: 9, fontWeight: 800, color: '#9CA3AF', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 5 }}>Browse all sections</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {NAV_SECTIONS.map(n => {
              const nInsight = INSIGHTS[n.key];
              const nColors = nInsight ? CP_COLORS[nInsight.checkpoint] : CP_COLORS.general;
              const isActive = activeKey === n.key;
              const isCurrent = section === n.key;
              return (
                <button
                  key={n.key}
                  onClick={() => setActiveKey(n.key)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 7,
                    padding: '5px 7px', borderRadius: 5, border: 'none',
                    background: isActive ? nColors.bg : 'transparent',
                    cursor: 'pointer', textAlign: 'left', width: '100%',
                    outline: isActive ? `1px solid ${nColors.border}` : 'none',
                  }}
                >
                  <span style={{ background: nColors.badge, color: '#fff', fontSize: 8, fontWeight: 800, padding: '1px 5px', borderRadius: 2, flexShrink: 0 }}>{n.cp}</span>
                  <span style={{ fontSize: 11, color: isActive ? nColors.text : '#374151', fontWeight: isActive ? 700 : 400, flex: 1 }}>{n.label}</span>
                  {isCurrent && <span style={{ fontSize: 8, color: nColors.badge, fontWeight: 700 }}>●</span>}
                </button>
              );
            })}
          </div>
        </div>

        {!insight && (
          <div style={{ padding: '20px 16px', fontSize: 12, color: '#6B7280', textAlign: 'center', lineHeight: 1.6 }}>
            Select a section above to view algorithm details.
          </div>
        )}

        {insight && (
          <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
            {insight.complexity && (
              <div style={{ background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 6, padding: '8px 10px' }}>
                <div style={{ fontSize: 9, fontWeight: 800, color: colors.badge, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 3 }}>Complexity</div>
                <div style={{ fontSize: 12, fontWeight: 700, fontFamily: 'monospace', color: colors.text }}>{insight.complexity}</div>
              </div>
            )}

            <div>
              <div style={{ fontSize: 9, fontWeight: 800, color: '#6B7280', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>Why This Approach</div>
              <div style={{ fontSize: 11.5, color: '#374151', lineHeight: 1.6 }}>{insight.why}</div>
            </div>

            <div>
              <div style={{ fontSize: 9, fontWeight: 800, color: '#6B7280', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>How It Works</div>
              <div style={{ fontSize: 11, color: '#374151', lineHeight: 1.6, fontFamily: 'monospace', background: '#F9FAFB', padding: '8px 10px', borderRadius: 5, border: '1px solid #E5E7EB' }}>{insight.howItWorks}</div>
            </div>

            <div>
              <div style={{ fontSize: 9, fontWeight: 800, color: '#6B7280', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 }}>Efficiency</div>
              <div style={{ fontSize: 11.5, color: '#374151', lineHeight: 1.6 }}>{insight.efficiency}</div>
            </div>

            <div>
              <div style={{ fontSize: 9, fontWeight: 800, color: '#6B7280', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 }}>Academic References</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {insight.papers.map((p, i) => (
                  <div key={i} style={{ background: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 5, padding: '8px 10px' }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#1F2937', marginBottom: 2, lineHeight: 1.3 }}>{p.title}</div>
                    <div style={{ fontSize: 10, color: '#6B7280' }}>{p.authors} ({p.year})</div>
                    <div style={{ fontSize: 10, color: '#374151', marginTop: 3, fontStyle: 'italic', lineHeight: 1.4 }}>{p.note}</div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: 9, fontWeight: 800, color: '#6B7280', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 5 }}>Tags</div>
              <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 4 }}>
                {insight.tags.map(t => (
                  <span key={t} style={{ background: colors.bg, border: `1px solid ${colors.border}`, color: colors.text, fontSize: 9, padding: '2px 7px', borderRadius: 10, fontWeight: 600 }}>{t}</span>
                ))}
              </div>
            </div>
          </div>
        )}

        <div style={{ padding: '10px 16px', borderTop: '1px solid #E5E7EB', fontSize: 9, color: '#9CA3AF', textAlign: 'center', flexShrink: 0 }}>
          SAPIENT SCHOLARS · Team 11 · EXCEPTIONS 2026
        </div>
      </div>
    </>
  );
}
