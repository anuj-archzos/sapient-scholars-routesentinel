interface ActivityItem {
  tracking_number: string;
  product: string;
  status: string;
  updated_at: string;
}

interface Props {
  items: ActivityItem[];
}

const STATUS_COLOR: Record<string, string> = {
  delivered: 'var(--qp-green)',
  in_transit: 'var(--qp-blue)',
  delayed: 'var(--qp-red)',
  dispatched: 'var(--qp-mustard)',
  created: 'var(--qp-charcoal-2)',
  out_for_delivery: '#c2410c',
  packed: '#5b21b6',
  confirmed: 'var(--qp-blue)',
  exception: 'var(--qp-red)',
};

export default function RecentActivity({ items }: Props) {
  if (!items || items.length === 0) {
    return <p style={{ fontSize: 13, color: 'var(--qp-charcoal-2)', padding: '12px 0' }}>No recent activity.</p>;
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {items.map((item, i) => (
        <div key={i} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '8px 0', borderBottom: '1px solid var(--qp-beige)', gap: 8,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, backgroundColor: STATUS_COLOR[item.status] || 'var(--qp-charcoal-2)' }} />
            <span style={{ fontFamily: 'var(--qp-font-mono)', fontSize: 11, color: 'var(--qp-blue)', flexShrink: 0 }}>{item.tracking_number}</span>
            <span style={{ fontSize: 12, color: 'var(--qp-charcoal)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.product}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'capitalize', color: STATUS_COLOR[item.status] || 'var(--qp-charcoal-2)' }}>
              {item.status.replace(/_/g, ' ')}
            </span>
            <span style={{ fontSize: 10, color: 'var(--qp-charcoal-2)' }}>
              {new Date(item.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
