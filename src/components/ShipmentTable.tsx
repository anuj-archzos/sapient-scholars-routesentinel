import { Shipment } from '@/types';
import StatusBadge from './StatusBadge';

interface Props {
  shipments: Shipment[];
  onSelect: (s: Shipment) => void;
  onStatusUpdate: (id: string, status: string) => void;
}

const NEXT_STATUS: Record<string, string> = {
  created: 'confirmed', confirmed: 'packed', packed: 'dispatched',
  dispatched: 'in_transit', in_transit: 'out_for_delivery', out_for_delivery: 'delivered',
};

export default function ShipmentTable({ shipments, onSelect, onStatusUpdate }: Props) {
  if (shipments.length === 0) {
    return (
      <div className="qp-card" style={{ padding: 48, textAlign: 'center' }}>
        <img src="/assets/logistics/paper-boxes/carton-closed.svg" alt="" style={{ width: 80, margin: '0 auto 12px', display: 'block', opacity: 0.5 }} />
        <p style={{ color: 'var(--qp-charcoal-2)' }}>No shipments found.</p>
      </div>
    );
  }
  return (
    <div className="qp-card" style={{ overflow: 'hidden' }}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--qp-beige-2)', backgroundColor: 'var(--qp-beige)' }}>
              {['Tracking #', 'Product', 'Route', 'Status', 'Priority', 'Vehicle', 'ETA', ''].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, color: 'var(--qp-charcoal-2)', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shipments.map(s => (
              <tr key={s.id} onClick={() => onSelect(s)}
                style={{ borderBottom: '1px solid var(--qp-beige)', cursor: 'pointer', transition: 'background 0.1s' }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--qp-beige)')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}>
                <td style={{ padding: '10px 12px', fontFamily: 'var(--qp-font-mono)', color: 'var(--qp-blue)', fontWeight: 600, whiteSpace: 'nowrap' }}>{s.tracking_number}</td>
                <td style={{ padding: '10px 12px' }}>
                  <div style={{ fontWeight: 500 }}>{s.product}</div>
                  <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)' }}>×{s.quantity}</div>
                </td>
                <td style={{ padding: '10px 12px', maxWidth: 180 }}>
                  <div style={{ fontSize: 12, color: 'var(--qp-charcoal-2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {s.origin} → {s.destination}
                  </div>
                </td>
                <td style={{ padding: '10px 12px' }}><StatusBadge status={s.status} /></td>
                <td style={{ padding: '10px 12px' }}>
                  <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 4, backgroundColor: s.priority === 'urgent' ? 'var(--qp-red)' : s.priority === 'high' ? 'var(--qp-mustard)' : 'var(--qp-beige-2)', color: s.priority === 'urgent' || s.priority === 'high' ? 'white' : 'var(--qp-charcoal-2)' }}>{s.priority}</span>
                </td>
                <td style={{ padding: '10px 12px', color: 'var(--qp-charcoal-2)', fontSize: 12 }}>{s.vehicle_name || '—'}</td>
                <td style={{ padding: '10px 12px', color: 'var(--qp-charcoal-2)', fontSize: 12, whiteSpace: 'nowrap' }}>
                  {s.expected_delivery ? new Date(s.expected_delivery).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                </td>
                <td style={{ padding: '10px 12px' }} onClick={e => e.stopPropagation()}>
                  {NEXT_STATUS[s.status] && (
                    <button onClick={() => onStatusUpdate(s.id, NEXT_STATUS[s.status])}
                      style={{ fontSize: 11, padding: '3px 10px', backgroundColor: 'var(--qp-green-wash)', color: 'var(--qp-green-dark)', border: '1px solid var(--qp-green-light)', borderRadius: 4, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                      → {NEXT_STATUS[s.status].replace(/_/g, ' ')}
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
