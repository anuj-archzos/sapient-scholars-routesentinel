'use client';

import { useState, useEffect, useCallback } from 'react';
import type { WarehouseStatus, WarehouseZone, ZoneProduct, WarehouseAlert } from '@/types/warehouse';

function healthColor(score: number): string {
  if (score >= 90) return '#5E7D5A';
  if (score >= 75) return '#4A6A85';
  if (score >= 55) return '#D4A64A';
  if (score >= 35) return '#B5523B';
  return '#991B1B';
}

function riskColor(risk: 'critical' | 'warning' | 'ok'): string {
  if (risk === 'critical') return '#B5523B';
  if (risk === 'warning') return '#D4A64A';
  return '#5E7D5A';
}

function ZoneStatusPill({ status }: { status: 'healthy' | 'warning' | 'critical' }) {
  const cfg = {
    healthy: { bg: '#D5E0CF', color: '#3F5A40', label: 'Healthy' },
    warning: { bg: '#FEF3C7', color: '#78580A', label: 'Warning' },
    critical: { bg: '#FEE2E2', color: '#991B1B', label: 'Critical' },
  }[status];
  return (
    <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: cfg.bg, color: cfg.color }}>
      {cfg.label}
    </span>
  );
}

function AlertRow({ alert }: { alert: WarehouseAlert }) {
  const cfg = {
    critical: { bg: '#FEF2F2', border: '#FCA5A5', badge: '#DC2626', badgeText: 'CRITICAL' },
    warning:  { bg: '#FFFBEB', border: '#FCD34D', badge: '#D97706', badgeText: 'WARNING' },
    info:     { bg: '#EFF6FF', border: '#93C5FD', badge: '#2563EB', badgeText: 'INFO' },
  }[alert.severity];
  return (
    <div style={{ display: 'flex', gap: 12, padding: '10px 14px', background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 7, marginBottom: 8 }}>
      <span style={{ fontSize: 10, fontWeight: 800, padding: '2px 7px', borderRadius: 4, background: cfg.badge, color: '#fff', whiteSpace: 'nowrap', alignSelf: 'flex-start', marginTop: 1 }}>
        {cfg.badgeText}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--qp-charcoal)' }}>{alert.title}</div>
        <div style={{ fontSize: 12, color: 'var(--qp-charcoal-2)', marginTop: 2 }}>{alert.body}</div>
      </div>
      {alert.action && (
        <div style={{ fontSize: 11, color: 'var(--qp-green-dark)', fontStyle: 'italic', textAlign: 'right', maxWidth: 160, flexShrink: 0, alignSelf: 'center' }}>
          {alert.action}
        </div>
      )}
    </div>
  );
}

function StockBar({ value, max, risk }: { value: number; max: number; risk: 'critical' | 'warning' | 'ok' }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div style={{ height: 5, background: 'var(--qp-beige-2)', borderRadius: 3, overflow: 'hidden', flex: 1 }}>
      <div style={{ height: '100%', width: `${pct}%`, background: riskColor(risk), borderRadius: 3, transition: 'width 0.5s' }} />
    </div>
  );
}

function ProductRow({ p }: { p: ZoneProduct }) {
  return (
    <div style={{ padding: '8px 0', borderBottom: '1px solid var(--qp-beige)', display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--qp-charcoal)' }}>{p.name}</span>
          <span style={{ fontSize: 10, color: 'var(--qp-charcoal-2)', marginLeft: 6 }}>{p.sku}</span>
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, color: riskColor(p.risk_level), whiteSpace: 'nowrap' }}>
          {p.current_stock} / {p.max_stock}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <StockBar value={p.current_stock} max={p.max_stock} risk={p.risk_level} />
        <span style={{ fontSize: 10, color: 'var(--qp-charcoal-2)', whiteSpace: 'nowrap' }}>
          {p.days_until_stockout !== null ? `${p.days_until_stockout}d` : '—'}
        </span>
      </div>
      {p.risk_level !== 'ok' && p.best_supplier && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 2 }}>
          <span style={{ fontSize: 10, color: 'var(--qp-charcoal-2)' }}>Best supplier:</span>
          <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--qp-green-dark)' }}>{p.best_supplier.name}</span>
          <span style={{ fontSize: 9, fontWeight: 700, padding: '1px 5px', borderRadius: 3, background: '#D5E0CF', color: '#3F5A40' }}>Tier {p.best_supplier.tier}</span>
          <span style={{ fontSize: 10, color: 'var(--qp-charcoal-2)' }}>{p.best_supplier.effective_lead_time_days}d lead</span>
        </div>
      )}
    </div>
  );
}

function ZoneCard({ zone }: { zone: WarehouseZone }) {
  return (
    <div className="qp-card" style={{ padding: '1rem 1.1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--qp-charcoal)' }}>{zone.name}</div>
          <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', marginTop: 2 }}>
            {zone.products.length} SKUs · ${zone.total_value.toLocaleString(undefined, { maximumFractionDigits: 0 })} value
          </div>
        </div>
        <ZoneStatusPill status={zone.status} />
      </div>
      <div>
        {zone.products.map(p => <ProductRow key={p.id} p={p} />)}
        {zone.products.length === 0 && (
          <div style={{ fontSize: 12, color: 'var(--qp-charcoal-2)', padding: '8px 0', textAlign: 'center' }}>No products in this zone</div>
        )}
      </div>
    </div>
  );
}

function RestockTable({ status, onNavigate }: { status: WarehouseStatus; onNavigate?: () => void }) {
  const actionItems = status.zones
    .flatMap(z => z.products)
    .filter(p => p.risk_level !== 'ok')
    .sort((a, b) => {
      const o = { critical: 0, warning: 1, ok: 2 };
      return o[a.risk_level] - o[b.risk_level];
    });

  if (actionItems.length === 0) return null;

  return (
    <div className="qp-card" style={{ padding: '1.1rem 1.2rem', marginTop: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--qp-charcoal)' }}>Recommended Restock Actions</h3>
        <span style={{ fontSize: 11, color: 'var(--qp-charcoal-2)' }}>Supplier intelligence powered by CP3 Scorecard</span>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ background: 'var(--qp-beige)', textAlign: 'left' }}>
              {['Product', 'Current', 'Safety', 'Reorder Qty', 'Best Supplier', 'Tier', 'Unit Price', 'Lead Time', ''].map(h => (
                <th key={h} style={{ padding: '7px 10px', fontWeight: 700, color: 'var(--qp-charcoal)', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {actionItems.map(p => (
              <tr key={p.id} style={{ borderBottom: '1px solid var(--qp-beige)' }}>
                <td style={{ padding: '8px 10px' }}>
                  <div style={{ fontWeight: 600, color: 'var(--qp-charcoal)' }}>{p.name}</div>
                  <div style={{ fontSize: 10, color: 'var(--qp-charcoal-2)' }}>{p.sku}</div>
                </td>
                <td style={{ padding: '8px 10px', fontWeight: 700, color: riskColor(p.risk_level) }}>{p.current_stock}</td>
                <td style={{ padding: '8px 10px', color: 'var(--qp-charcoal-2)' }}>{p.safety_stock}</td>
                <td style={{ padding: '8px 10px', fontWeight: 600 }}>{p.reorder_quantity}</td>
                <td style={{ padding: '8px 10px' }}>
                  {p.best_supplier ? (
                    <span style={{ color: 'var(--qp-green-dark)', fontWeight: 600 }}>{p.best_supplier.name}</span>
                  ) : <span style={{ color: 'var(--qp-charcoal-2)' }}>—</span>}
                </td>
                <td style={{ padding: '8px 10px' }}>
                  {p.best_supplier ? (
                    <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 3, background: '#D5E0CF', color: '#3F5A40' }}>Tier {p.best_supplier.tier}</span>
                  ) : '—'}
                </td>
                <td style={{ padding: '8px 10px' }}>
                  {p.best_supplier ? `$${p.best_supplier.unit_price.toFixed(2)}` : '—'}
                </td>
                <td style={{ padding: '8px 10px' }}>
                  {p.best_supplier ? `${p.best_supplier.effective_lead_time_days}d` : '—'}
                </td>
                <td style={{ padding: '8px 10px' }}>
                  {p.best_supplier ? (
                    <button
                      onClick={onNavigate}
                      style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 5, background: 'var(--qp-green-dark)', color: '#fff', border: 'none', cursor: 'pointer' }}
                    >
                      Order Now
                    </button>
                  ) : (
                    <button
                      onClick={onNavigate}
                      style={{ fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 5, background: 'var(--qp-beige)', color: 'var(--qp-charcoal)', border: '1px solid var(--qp-beige-2)', cursor: 'pointer' }}
                    >
                      Add Supplier
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function SmartWarehouseSection({ onNavigateToProcurement }: { onNavigateToProcurement?: () => void }) {
  const [status, setStatus] = useState<WarehouseStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/warehouse/status');
      if (!res.ok) throw new Error((await res.json()).error ?? 'Failed');
      setStatus(await res.json());
      setLastRefresh(new Date());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Auto-refresh every 30s
  useEffect(() => {
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [load]);

  return (
    <div>
      {/* Header */}
      <div className="qp-card overflow-hidden mb-6">
        <div style={{ background: 'linear-gradient(135deg, var(--qp-green-dark) 0%, #2A4A2A 100%)', padding: '2rem', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ fontFamily: 'var(--qp-font-display)', fontSize: 24, marginBottom: 4 }}>
                Smart Warehouse — Automated Monitoring
              </h2>
              <p style={{ fontSize: 13, opacity: 0.8 }}>
                Checkpoint 4 · Real-time stock monitoring · Supplier-integrated restock intelligence · Zone health tracking
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
              <button onClick={load} style={{ fontSize: 12, padding: '5px 12px', borderRadius: 6, background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', color: '#fff', cursor: 'pointer' }}>
                ↻ Refresh
              </button>
              <span style={{ fontSize: 10, opacity: 0.6 }}>Last: {lastRefresh.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      </div>

      {loading && !status && (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--qp-charcoal-2)', fontSize: 14 }}>
          Scanning warehouse status…
        </div>
      )}
      {error && (
        <div style={{ padding: '2rem', background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 8, color: '#991B1B', fontSize: 13 }}>
          {error}
        </div>
      )}

      {status && (
        <>
          {/* KPI Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {[
              { label: 'Health Score', value: `${status.health_score}/100`, sub: status.health_label, color: healthColor(status.health_score) },
              { label: 'Critical Items', value: status.critical_count, color: '#B5523B' },
              { label: 'Warning Items', value: status.warning_count, color: '#D4A64A' },
              { label: 'Healthy Items', value: status.ok_count, color: '#5E7D5A' },
              { label: 'Pending Restocks', value: status.pending_restocks, color: 'var(--qp-charcoal)' },
            ].map(k => (
              <div key={k.label} className="qp-card" style={{ padding: '0.9rem 1rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: k.color }}>{k.value}</div>
                <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', marginTop: 2 }}>{k.label}</div>
                {'sub' in k && k.sub && <div style={{ fontSize: 10, color: k.color, marginTop: 1 }}>{k.sub}</div>}
              </div>
            ))}
          </div>

          {/* Alert Feed */}
          {status.alerts.length > 0 && (
            <div className="qp-card" style={{ padding: '1.1rem 1.2rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--qp-charcoal)' }}>
                  Automated Alerts
                  <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 700, padding: '2px 7px', borderRadius: 999, background: status.critical_count > 0 ? '#FEE2E2' : '#FEF3C7', color: status.critical_count > 0 ? '#991B1B' : '#78580A' }}>
                    {status.alerts.length}
                  </span>
                </h3>
                <span style={{ fontSize: 11, color: 'var(--qp-charcoal-2)' }}>Auto-generated from stock thresholds</span>
              </div>
              {status.alerts.map(a => <AlertRow key={a.id} alert={a} />)}
            </div>
          )}

          {status.alerts.length === 0 && (
            <div className="qp-card" style={{ padding: '1rem 1.2rem', marginBottom: '1.5rem', background: '#F0FDF4', border: '1px solid #86EFAC' }}>
              <div style={{ fontSize: 13, color: '#166534', fontWeight: 600 }}>All systems nominal — no alerts generated</div>
              <div style={{ fontSize: 12, color: '#166534', marginTop: 2, opacity: 0.8 }}>All inventory levels are above safety stock and reorder points.</div>
            </div>
          )}

          {/* Zone Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            {status.zones.map(z => <ZoneCard key={z.id} zone={z} />)}
          </div>

          {/* Restock Table */}
          <RestockTable status={status} onNavigate={onNavigateToProcurement} />

          {/* Total value */}
          <div style={{ marginTop: '1rem', fontSize: 12, color: 'var(--qp-charcoal-2)', textAlign: 'right' }}>
            Total warehouse stock value: <strong>${status.total_stock_value.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong>
            <span style={{ marginLeft: 12, opacity: 0.7 }}>Refreshed {new Date(status.generated_at).toLocaleTimeString()}</span>
          </div>
        </>
      )}
    </div>
  );
}
