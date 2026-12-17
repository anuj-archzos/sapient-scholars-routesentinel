import { ShipmentStatus } from '@/types';

const CFG: Record<ShipmentStatus, { label: string; bg: string; color: string }> = {
  created: { label: 'Created', bg: 'var(--qp-beige-2)', color: 'var(--qp-charcoal-2)' },
  confirmed: { label: 'Confirmed', bg: '#dbeafe', color: '#1e40af' },
  packed: { label: 'Packed', bg: '#ede9fe', color: '#5b21b6' },
  dispatched: { label: 'Dispatched', bg: '#fef3c7', color: '#92400e' },
  in_transit: { label: 'In Transit', bg: '#dbeafe', color: 'var(--qp-blue)' },
  out_for_delivery: { label: 'Out for Delivery', bg: '#ffedd5', color: '#c2410c' },
  delivered: { label: 'Delivered', bg: 'var(--qp-green-wash)', color: 'var(--qp-green-dark)' },
  delayed: { label: 'Delayed', bg: '#fee2e2', color: 'var(--qp-red)' },
  exception: { label: 'Exception', bg: '#fee2e2', color: 'var(--qp-red)' },
};

export default function StatusBadge({ status }: { status: ShipmentStatus }) {
  const c = CFG[status] || { label: status, bg: 'var(--qp-beige-2)', color: 'var(--qp-charcoal-2)' };
  return (
    <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 4, backgroundColor: c.bg, color: c.color, whiteSpace: 'nowrap' }}>
      {c.label}
    </span>
  );
}
