'use client';

import { useState } from 'react';
import type { InventoryProductWithForecast } from '@/types/inventory';
import StockAdjustModal from './StockAdjustModal';

const RISK_STYLES = {
  critical: { bg: '#FFF0EE', border: '#C0392B', text: '#C0392B', label: 'CRITICAL' },
  warning:  { bg: '#FFFBEE', border: '#D4A017', text: '#B8860B', label: 'WARNING' },
  ok:       { bg: '#F0F7EE', border: '#5E7D5A', text: '#3F5A40', label: 'IN STOCK' },
};

interface Props {
  product: InventoryProductWithForecast;
  onRefresh: () => void;
}

export default function ProductCard({ product: p, onRefresh }: Props) {
  const [adjusting, setAdjusting] = useState(false);
  const style = RISK_STYLES[p.risk_level];
  const stockPct = Math.min(100, Math.round((p.current_stock / p.max_stock) * 100));
  const ropPct = Math.min(100, Math.round((p.reorder_point / p.max_stock) * 100));

  return (
    <>
      <div className="qp-card" style={{ padding: '1rem', border: `1.5px solid ${style.border}`, background: style.bg }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--qp-charcoal)' }}>{p.name}</div>
            <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', fontFamily: 'var(--qp-font-mono)' }}>{p.sku}</div>
          </div>
          <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 4, background: style.border, color: 'white', letterSpacing: '0.05em' }}>
            {style.label}
          </span>
        </div>

        <div style={{ marginBottom: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
            <span style={{ color: 'var(--qp-charcoal-2)' }}>Stock</span>
            <span style={{ fontWeight: 700, color: style.text }}>{p.current_stock} / {p.max_stock} {p.unit}</span>
          </div>
          <div style={{ height: 6, background: '#E8E0D5', borderRadius: 3, overflow: 'hidden', position: 'relative' }}>
            <div style={{ position: 'absolute', left: `${ropPct}%`, top: 0, bottom: 0, width: 2, background: '#D4A017', zIndex: 1 }} title={`Reorder point: ${p.reorder_point}`} />
            <div style={{ height: '100%', width: `${stockPct}%`, background: style.border, borderRadius: 3, transition: 'width 0.5s' }} />
          </div>
          <div style={{ fontSize: 10, color: 'var(--qp-charcoal-2)', marginTop: 2 }}>
            Safety: {p.safety_stock} · Reorder at: {p.reorder_point} · Lead: {p.lead_time_days}d
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 10 }}>
          <span style={{ color: 'var(--qp-charcoal-2)' }}>
            {p.daily_consumption_rate > 0
              ? `${p.daily_consumption_rate} ${p.unit}/day`
              : 'No recent usage'}
          </span>
          <span style={{ color: style.text, fontWeight: 600 }}>
            {p.days_until_stockout !== null ? `~${p.days_until_stockout}d left` : '—'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={() => setAdjusting(true)}
            style={{ flex: 1, padding: '0.35rem', fontSize: 11, fontWeight: 600, border: `1px solid ${style.border}`, borderRadius: 5, background: 'white', color: style.text, cursor: 'pointer' }}>
            Adjust Stock
          </button>
          <div style={{ fontSize: 10, color: 'var(--qp-charcoal-2)', display: 'flex', alignItems: 'center', paddingLeft: 4 }}>
            {p.warehouse_location}
          </div>
        </div>
      </div>

      {adjusting && (
        <StockAdjustModal
          productId={p.id} productName={p.name} currentStock={p.current_stock} unit={p.unit}
          onClose={() => setAdjusting(false)}
          onDone={() => { setAdjusting(false); onRefresh(); }}
        />
      )}
    </>
  );
}
