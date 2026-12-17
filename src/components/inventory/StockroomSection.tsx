'use client';

import { useEffect, useState, useCallback } from 'react';
import type { InventoryProductWithForecast, ForecastItem, RestockRecommendation, InventoryMovement } from '@/types/inventory';
import ProductCard from './ProductCard';
import ForecastRow from './ForecastRow';

type Tab = 'overview' | 'products' | 'forecast' | 'recommendations' | 'movements';

const URGENCY_COLORS = { critical: '#C0392B', high: '#E67E22', medium: '#D4A017', low: '#5E7D5A' };
const STATUS_COLORS = { pending: '#D4A017', approved: '#5E7D5A', dismissed: '#B8A99A', ordered: '#4A7FA5' };
const MOV_COLORS = { inbound: '#5E7D5A', outbound: '#C0392B', adjustment: '#4A7FA5', return: '#7A6FA5' };

export default function StockroomSection() {
  const [tab, setTab] = useState<Tab>('overview');
  const [products, setProducts] = useState<InventoryProductWithForecast[]>([]);
  const [forecast, setForecast] = useState<ForecastItem[]>([]);
  const [recommendations, setRecommendations] = useState<(RestockRecommendation & { product_name: string; sku: string })[]>([]);
  const [movements, setMovements] = useState<(InventoryMovement & { product_name: string; sku: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [inv, fcast, recs, movs] = await Promise.all([
        fetch('/api/inventory').then(r => r.json()),
        fetch('/api/inventory/forecast').then(r => r.json()),
        fetch('/api/inventory/restock').then(r => r.json()),
        fetch('/api/inventory/movements').then(r => r.json()),
      ]);
      if (Array.isArray(inv)) setProducts(inv);
      if (Array.isArray(fcast)) setForecast(fcast);
      if (Array.isArray(recs)) setRecommendations(recs);
      if (Array.isArray(movs)) setMovements(movs);
    } catch { /* silent */ }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const generateRecommendations = async () => {
    setGenerating(true);
    await fetch('/api/inventory/restock', { method: 'POST' });
    await load();
    setTab('recommendations');
    setGenerating(false);
  };

  const updateRestock = async (id: number, status: string) => {
    await fetch(`/api/inventory/restock/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await load();
  };

  // Stats
  const critical = products.filter(p => p.risk_level === 'critical').length;
  const warning = products.filter(p => p.risk_level === 'warning').length;
  const ok = products.filter(p => p.risk_level === 'ok').length;
  const totalValue = products.reduce((s, p) => s + p.current_stock * p.unit_cost, 0);
  const pendingRecs = recommendations.filter(r => r.status === 'pending').length;

  const TABS: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'products', label: `Products (${products.length})` },
    { id: 'forecast', label: 'Forecast' },
    { id: 'recommendations', label: `Restock${pendingRecs > 0 ? ` (${pendingRecs})` : ''}` },
    { id: 'movements', label: 'Movements' },
  ];

  const formatDate = (s: string) => { try { return new Date(s).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { return s; } };

  return (
    <div>
      {/* Header card */}
      <div className="qp-card overflow-hidden mb-6">
        <div style={{ background: 'var(--qp-green-dark)', padding: '2rem', color: 'white' }}>
          <h2 style={{ fontFamily: 'var(--qp-font-display)', fontSize: 24, marginBottom: 4 }}>Stockroom — Inventory Predictor</h2>
          <p style={{ fontSize: 13, opacity: 0.8 }}>Quillmont Paper Co. · Checkpoint 2 · Reorder Point forecasting with safety stock</p>
        </div>
      </div>

      {/* KPI bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Products', value: products.length, color: 'var(--qp-charcoal)' },
          { label: 'Critical', value: critical, color: '#C0392B' },
          { label: 'Warning', value: warning, color: '#D4A017' },
          { label: 'In Stock', value: ok, color: '#5E7D5A' },
          { label: 'Stock Value', value: `$${totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: 'var(--qp-blue)' },
          { label: 'Pending Restocks', value: pendingRecs, color: '#7A6FA5' },
        ].map(k => (
          <div key={k.label} className="qp-card" style={{ padding: '0.9rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, color: k.color }}>{k.value}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--qp-charcoal-2)', marginTop: 2 }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Alert bar */}
      {(critical > 0 || warning > 0) && (
        <div style={{ marginBottom: '1.25rem', padding: '0.75rem 1rem', background: critical > 0 ? 'rgba(192,57,43,0.08)' : 'rgba(212,160,23,0.08)', border: `1px solid ${critical > 0 ? '#C0392B' : '#D4A017'}`, borderRadius: 8, fontSize: 13 }}>
          <strong style={{ color: critical > 0 ? '#C0392B' : '#B8860B' }}>
            {critical > 0 ? `${critical} product${critical > 1 ? 's' : ''} at CRITICAL stock level` : `${warning} product${warning > 1 ? 's' : ''} at reorder point`}
          </strong>
          {' — '}
          <button onClick={generateRecommendations} disabled={generating}
            style={{ background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', color: 'inherit', fontWeight: 600, fontSize: 13 }}>
            {generating ? 'Generating…' : 'Generate restock recommendations'}
          </button>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: '1rem', borderBottom: '2px solid var(--qp-beige)', paddingBottom: 0, overflowX: 'auto', flexWrap: 'nowrap' as const }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{
              padding: '0.5rem 1rem', fontSize: 13, border: 'none', cursor: 'pointer', borderRadius: '6px 6px 0 0',
              background: tab === t.id ? 'var(--qp-green-dark)' : 'transparent',
              color: tab === t.id ? 'white' : 'var(--qp-charcoal)',
              fontWeight: tab === t.id ? 600 : 400,
              marginBottom: -2, borderBottom: tab === t.id ? '2px solid var(--qp-green-dark)' : '2px solid transparent',
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {loading && <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--qp-charcoal-2)' }}>Loading inventory data…</div>}

      {!loading && tab === 'overview' && (
        <div>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--qp-charcoal)', marginBottom: 12 }}>Products Requiring Attention</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            {products.filter(p => p.risk_level !== 'ok').map(p => (
              <ProductCard key={p.id} product={p} onRefresh={load} />
            ))}
            {products.filter(p => p.risk_level !== 'ok').length === 0 && (
              <div className="qp-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--qp-charcoal-2)', gridColumn: '1/-1' }}>
                All products are adequately stocked. Dwight would be pleased.
              </div>
            )}
          </div>
          {products.some(p => p.days_until_stockout !== null && p.days_until_stockout < 60) && (
            <>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--qp-charcoal)', marginBottom: 12 }}>Upcoming Stockouts (60 days)</h3>
              <div className="qp-card" style={{ overflow: 'hidden' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 80px', gap: '0.5rem', padding: '0.5rem 1rem', background: 'var(--qp-green-wash)', fontSize: 11, fontWeight: 700, color: 'var(--qp-green-dark)', textTransform: 'uppercase' }}>
                  <span>Product</span><span style={{ textAlign: 'right' }}>Stock</span><span style={{ textAlign: 'right' }}>Days Left</span>
                </div>
                {products.filter(p => p.days_until_stockout !== null && p.days_until_stockout < 60)
                  .sort((a, b) => (a.days_until_stockout ?? 999) - (b.days_until_stockout ?? 999))
                  .map(p => (
                  <div key={p.id} style={{ display: 'grid', gridTemplateColumns: '1fr 90px 80px', gap: '0.5rem', padding: '0.6rem 1rem', borderBottom: '1px solid var(--qp-beige)', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 13, color: 'var(--qp-charcoal)' }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)' }}>{p.sku}</div>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: 13, fontWeight: 600 }}>{p.current_stock} {p.unit}</div>
                    <div style={{ textAlign: 'right', fontSize: 13, fontWeight: 700, color: (p.days_until_stockout ?? 99) <= 7 ? '#C0392B' : (p.days_until_stockout ?? 99) <= 21 ? '#D4A017' : '#5E7D5A' }}>
                      ~{p.days_until_stockout}d
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {!loading && tab === 'products' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
          {products.map(p => <ProductCard key={p.id} product={p} onRefresh={load} />)}
        </div>
      )}

      {!loading && tab === 'forecast' && (
        <div className="qp-card" style={{ overflow: 'auto' }}>
          <div style={{ minWidth: 540, display: 'grid', gridTemplateColumns: '1fr 80px 80px 90px 80px 1fr', gap: '0.75rem', padding: '0.6rem 1rem', background: 'var(--qp-green-wash)', fontSize: 11, fontWeight: 700, color: 'var(--qp-green-dark)', textTransform: 'uppercase' }}>
            <span>Product</span><span style={{ textAlign: 'center' }}>Risk</span>
            <span style={{ textAlign: 'right' }}>Stock</span><span style={{ textAlign: 'right' }}>Rate</span>
            <span style={{ textAlign: 'right' }}>Days</span><span>Forecast</span>
          </div>
          {forecast.map(f => <ForecastRow key={f.product_id} item={f} />)}
          {forecast.length === 0 && (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--qp-charcoal-2)' }}>No forecast data available.</div>
          )}
        </div>
      )}

      {!loading && tab === 'recommendations' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--qp-charcoal)' }}>Restock Recommendations</h3>
            <button onClick={generateRecommendations} disabled={generating}
              style={{ padding: '0.4rem 1rem', fontSize: 12, fontWeight: 600, border: 'none', borderRadius: 6, background: 'var(--qp-green-dark)', color: 'white', cursor: generating ? 'not-allowed' : 'pointer' }}>
              {generating ? 'Generating…' : 'Regenerate'}
            </button>
          </div>

          {recommendations.length === 0 ? (
            <div className="qp-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--qp-charcoal-2)' }}>
              No recommendations yet.{' '}
              <button onClick={generateRecommendations} style={{ background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline', color: 'var(--qp-green-dark)', fontWeight: 600 }}>
                Generate now
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recommendations.map(r => (
                <div key={r.id} className="qp-card" style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--qp-charcoal)' }}>{r.product_name}</div>
                      <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', fontFamily: 'var(--qp-font-mono)' }}>{r.sku}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <span style={{ padding: '2px 8px', borderRadius: 4, background: URGENCY_COLORS[r.urgency], color: 'white', fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>
                        {r.urgency}
                      </span>
                      <span style={{ padding: '2px 8px', borderRadius: 4, background: STATUS_COLORS[r.status] + '22', color: STATUS_COLORS[r.status], fontSize: 10, fontWeight: 700, textTransform: 'uppercase', border: `1px solid ${STATUS_COLORS[r.status]}` }}>
                        {r.status}
                      </span>
                    </div>
                  </div>

                  <div style={{ fontSize: 12, color: 'var(--qp-charcoal-2)', marginBottom: 8, lineHeight: 1.5 }}>{r.reason}</div>

                  <div style={{ display: 'flex', gap: '1.5rem', fontSize: 12, marginBottom: 10 }}>
                    <span>Recommend: <strong style={{ color: 'var(--qp-green-dark)' }}>{r.recommended_quantity} units</strong></span>
                    <span>Current: <strong>{r.current_stock}</strong></span>
                    {r.days_until_stockout !== null && <span>Stockout in: <strong style={{ color: '#C0392B' }}>~{Math.round(r.days_until_stockout)}d</strong></span>}
                  </div>

                  {r.status === 'pending' && (
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => updateRestock(r.id, 'approved')}
                        style={{ padding: '0.3rem 0.75rem', fontSize: 12, fontWeight: 600, border: 'none', borderRadius: 5, background: '#5E7D5A', color: 'white', cursor: 'pointer' }}>
                        Approve
                      </button>
                      <button onClick={() => updateRestock(r.id, 'ordered')}
                        style={{ padding: '0.3rem 0.75rem', fontSize: 12, fontWeight: 600, border: '1px solid #4A7FA5', borderRadius: 5, background: 'white', color: '#4A7FA5', cursor: 'pointer' }}>
                        Mark Ordered
                      </button>
                      <button onClick={() => updateRestock(r.id, 'dismissed')}
                        style={{ padding: '0.3rem 0.75rem', fontSize: 12, border: '1px solid #B8A99A', borderRadius: 5, background: 'white', color: '#6B5D52', cursor: 'pointer' }}>
                        Dismiss
                      </button>
                    </div>
                  )}
                  {r.status !== 'pending' && (
                    <button onClick={() => updateRestock(r.id, 'pending')}
                      style={{ padding: '0.3rem 0.75rem', fontSize: 11, border: '1px solid var(--qp-beige-2)', borderRadius: 5, background: 'white', color: 'var(--qp-charcoal-2)', cursor: 'pointer' }}>
                      Reset to pending
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!loading && tab === 'movements' && (
        <div className="qp-card" style={{ overflow: 'auto' }}>
          <div style={{ minWidth: 480, display: 'grid', gridTemplateColumns: '1fr 100px 70px 1fr 140px', gap: '0.5rem', padding: '0.6rem 1rem', background: 'var(--qp-green-wash)', fontSize: 11, fontWeight: 700, color: 'var(--qp-green-dark)', textTransform: 'uppercase' }}>
            <span>Product</span><span>Type</span><span style={{ textAlign: 'right' }}>Qty</span><span>Notes</span><span style={{ textAlign: 'right' }}>Time</span>
          </div>
          {movements.length === 0 && (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--qp-charcoal-2)' }}>No movements recorded yet.</div>
          )}
          {movements.map(m => (
            <div key={m.id} style={{ minWidth: 480, display: 'grid', gridTemplateColumns: '1fr 100px 70px 1fr 140px', gap: '0.5rem', padding: '0.6rem 1rem', borderBottom: '1px solid var(--qp-beige)', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 13, color: 'var(--qp-charcoal)' }}>{(m as unknown as { product_name?: string }).product_name ?? m.product_id}</div>
                <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)' }}>{(m as unknown as { sku?: string }).sku ?? ''}</div>
              </div>
              <span style={{ display: 'inline-block', padding: '2px 6px', borderRadius: 4, background: MOV_COLORS[m.movement_type] + '22', color: MOV_COLORS[m.movement_type], fontSize: 11, fontWeight: 600, textTransform: 'capitalize' }}>
                {m.movement_type}
              </span>
              <div style={{ textAlign: 'right', fontSize: 13, fontWeight: 700, color: m.movement_type === 'outbound' ? '#C0392B' : '#5E7D5A' }}>
                {m.movement_type === 'outbound' ? '-' : '+'}{m.quantity}
              </div>
              <div style={{ fontSize: 12, color: 'var(--qp-charcoal-2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {m.notes ?? '—'}
              </div>
              <div style={{ textAlign: 'right', fontSize: 11, color: 'var(--qp-charcoal-2)' }}>
                {formatDate(m.created_at)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
