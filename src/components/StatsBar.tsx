import { DashboardStats } from '@/types';

interface Props { stats: DashboardStats & { recent?: unknown[] } }

export default function StatsBar({ stats }: Props) {
  const items = [
    { label: 'Total', value: stats.total, color: 'var(--qp-charcoal)' },
    { label: 'Active', value: stats.active, color: 'var(--qp-blue)' },
    { label: 'In Transit', value: stats.in_transit, color: 'var(--qp-mustard)' },
    { label: 'Delivered', value: stats.delivered, color: 'var(--qp-green)' },
    { label: 'Delayed', value: stats.delayed, color: 'var(--qp-red)' },
    { label: 'Vehicles', value: stats.vehicles_active, color: 'var(--qp-wood)' },
  ];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 10, marginBottom: 20 }}>
      {items.map(item => (
        <div key={item.label} className="qp-card" style={{ padding: '14px 12px', textAlign: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: item.color }}>{(item.value as number) ?? 0}</div>
          <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', marginTop: 2 }}>{item.label}</div>
        </div>
      ))}
    </div>
  );
}
