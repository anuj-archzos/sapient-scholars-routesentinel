'use client';

import type { ForecastItem } from '@/types/inventory';

const RISK_BADGE = {
  critical: { bg: '#C0392B', text: 'CRITICAL' },
  warning:  { bg: '#D4A017', text: 'WARNING' },
  ok:       { bg: '#5E7D5A', text: 'OK' },
};

interface Props {
  item: ForecastItem;
}

export default function ForecastRow({ item: f }: Props) {
  const badge = RISK_BADGE[f.risk_level];
  const daysColor = f.days_until_stockout === null ? '#B8A99A'
    : f.days_until_stockout <= 7 ? '#C0392B'
    : f.days_until_stockout <= 21 ? '#D4A017'
    : '#5E7D5A';

  return (
    <div style={{
      minWidth: 540,
      display: 'grid',
      gridTemplateColumns: '1fr 80px 80px 90px 80px 1fr',
      gap: '0.75rem',
      padding: '0.75rem 1rem',
      borderBottom: '1px solid var(--qp-beige)',
      alignItems: 'center',
      background: f.risk_level === 'critical' ? 'rgba(192,57,43,0.04)' : f.risk_level === 'warning' ? 'rgba(212,160,23,0.04)' : 'transparent',
    }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--qp-charcoal)' }}>{f.product_name}</div>
        <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', fontFamily: 'var(--qp-font-mono)' }}>{f.sku}</div>
      </div>

      <div style={{ textAlign: 'center' }}>
        <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, background: badge.bg, color: 'white', fontSize: 10, fontWeight: 700 }}>
          {badge.text}
        </span>
      </div>

      <div style={{ textAlign: 'right', fontSize: 13, fontWeight: 700, color: 'var(--qp-charcoal)' }}>
        {f.current_stock}
      </div>

      <div style={{ textAlign: 'right', fontSize: 13, color: 'var(--qp-charcoal-2)' }}>
        {f.daily_consumption_rate > 0 ? `${f.daily_consumption_rate}/day` : '—'}
      </div>

      <div style={{ textAlign: 'right', fontSize: 13, fontWeight: 700, color: daysColor }}>
        {f.days_until_stockout !== null ? `${f.days_until_stockout}d` : '∞'}
      </div>

      <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
           title={f.recommendation}>
        {f.recommendation}
      </div>
    </div>
  );
}
