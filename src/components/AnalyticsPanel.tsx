'use client';

import { useEffect, useState } from 'react';

interface StatusCount { status: string; count: number }
interface PriorityCount { priority: string; count: number }
interface DeliveryRate { total: number; delivered: number; delayed: number }
interface RouteCount { origin: string; destination: string; count: number }

interface Analytics {
  statusBreakdown: StatusCount[];
  priorityBreakdown: PriorityCount[];
  deliveryRate: DeliveryRate;
  topRoutes: RouteCount[];
}

const STATUS_COLORS: Record<string, string> = {
  delivered: '#5E7D5A',
  in_transit: '#4A7FA5',
  dispatched: '#7A6FA5',
  delayed: '#C0392B',
  pending: '#B8A99A',
  out_for_delivery: '#D4A017',
  packed: '#8B7355',
  confirmed: '#6B9E6B',
  order_received: '#A09080',
  loading: '#5B8FA8',
};

export default function AnalyticsPanel() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ padding: '2rem', textAlign: 'center', color: '#6B5D52' }}>
      Loading analytics…
    </div>
  );
  if (!data) return null;

  const total = data.deliveryRate?.total ?? 0;
  const delivered = data.deliveryRate?.delivered ?? 0;
  const delayed = data.deliveryRate?.delayed ?? 0;
  const successRate = total > 0 ? Math.round((delivered / total) * 100) : 0;
  const delayRate = total > 0 ? Math.round((delayed / total) * 100) : 0;

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem' }}>
        {[
          { label: 'Total Shipments', value: total, color: '#3F5A40' },
          { label: 'Success Rate', value: `${successRate}%`, color: '#5E7D5A' },
          { label: 'Delay Rate', value: `${delayRate}%`, color: '#C0392B' },
          { label: 'Delivered', value: delivered, color: '#4A7FA5' },
        ].map(kpi => (
          <div key={kpi.label} className="qp-card" style={{ padding: '1rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: kpi.color }}>{kpi.value}</div>
            <div style={{ fontSize: '0.72rem', color: '#6B5D52', marginTop: '0.25rem' }}>{kpi.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        {/* Status breakdown */}
        <div className="qp-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '0.82rem', fontWeight: 600, color: '#3F5A40', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Status Breakdown
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {data.statusBreakdown.map(({ status, count }) => {
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              const color = STATUS_COLORS[status] ?? '#B8A99A';
              return (
                <div key={status}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.2rem' }}>
                    <span style={{ color: '#3F5A40', textTransform: 'capitalize' }}>{status.replace(/_/g, ' ')}</span>
                    <span style={{ color: '#6B5D52' }}>{count} ({pct}%)</span>
                  </div>
                  <div style={{ height: '5px', background: '#E8E0D5', borderRadius: '3px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: '3px', transition: 'width 0.5s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top routes */}
        <div className="qp-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '0.82rem', fontWeight: 600, color: '#3F5A40', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Top Routes
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {data.topRoutes.map(({ origin, destination, count }, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem' }}>
                <span style={{ color: '#B8A99A', fontWeight: 700, minWidth: '1rem' }}>{i + 1}.</span>
                <span style={{ flex: 1, color: '#3F5A40', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{origin}</span>
                <span style={{ color: '#B8A99A', flexShrink: 0 }}>→</span>
                <span style={{ flex: 1, color: '#3F5A40', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textAlign: 'right' }}>{destination}</span>
                <span style={{ color: '#6B5D52', background: '#F0EBE3', padding: '0.1rem 0.4rem', borderRadius: '1rem', fontSize: '0.7rem', flexShrink: 0 }}>{count}</span>
              </div>
            ))}
            {data.topRoutes.length === 0 && (
              <p style={{ color: '#B8A99A', fontSize: '0.8rem' }}>No route data yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Priority mix */}
      <div className="qp-card" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '0.82rem', fontWeight: 600, color: '#3F5A40', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Priority Mix
        </h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {data.priorityBreakdown.map(({ priority, count }) => (
            <div key={priority} style={{ flex: '1', minWidth: '80px', textAlign: 'center', padding: '0.75rem', background: '#F7F3ED', borderRadius: '8px' }}>
              <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#3F5A40' }}>{count}</div>
              <div style={{ fontSize: '0.72rem', color: '#6B5D52', textTransform: 'capitalize', marginTop: '0.2rem' }}>{priority}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
