import { ShipmentHistory, ShipmentStatus } from '@/types';

interface Props {
  history: ShipmentHistory[];
  currentStatus: ShipmentStatus;
}

const STATUS_ICONS: Record<string, string> = {
  created: '📋',
  confirmed: '✅',
  packed: '📦',
  dispatched: '🚛',
  in_transit: '🛣️',
  out_for_delivery: '🏘️',
  delivered: '✅',
  delayed: '⚠️',
  exception: '🚨',
};

const STATUS_COLORS: Record<string, string> = {
  created: 'var(--qp-charcoal-2)',
  confirmed: 'var(--qp-blue)',
  packed: '#5b21b6',
  dispatched: 'var(--qp-mustard)',
  in_transit: 'var(--qp-blue)',
  out_for_delivery: '#c2410c',
  delivered: 'var(--qp-green)',
  delayed: 'var(--qp-red)',
  exception: 'var(--qp-red)',
};

export default function ShipmentTimeline({ history, currentStatus }: Props) {
  if (!history || history.length === 0) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', color: 'var(--qp-charcoal-2)' }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>
        <p style={{ fontSize: 13 }}>No tracking history yet.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '4px 0' }}>
      {history.map((event, index) => {
        const isLatest = index === 0;
        const color = STATUS_COLORS[event.status] || 'var(--qp-charcoal-2)';
        const icon = STATUS_ICONS[event.status] || '•';
        const date = new Date(event.created_at);

        return (
          <div key={event.id} style={{ display: 'flex', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 32, flexShrink: 0 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                backgroundColor: isLatest ? color : 'var(--qp-beige-2)',
                color: isLatest ? 'white' : 'var(--qp-charcoal-2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, flexShrink: 0,
                border: `2px solid ${isLatest ? color : 'var(--qp-beige-2)'}`,
                boxShadow: isLatest ? `0 0 0 3px ${color}22` : 'none',
              }}>
                {icon}
              </div>
              {index < history.length - 1 && (
                <div style={{ width: 2, flex: 1, backgroundColor: 'var(--qp-beige-2)', minHeight: 20, margin: '2px 0' }} />
              )}
            </div>
            <div style={{ paddingBottom: 16, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 }}>
                <span style={{ fontSize: 13, fontWeight: isLatest ? 700 : 500, color: isLatest ? color : 'var(--qp-charcoal)', textTransform: 'capitalize' }}>
                  {event.status.replace(/_/g, ' ')}
                </span>
                <span style={{ fontSize: 11, color: 'var(--qp-charcoal-2)' }}>
                  {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              {event.notes && (
                <p style={{ fontSize: 12, color: 'var(--qp-charcoal-2)', margin: '3px 0 0', lineHeight: 1.4 }}>{event.notes}</p>
              )}
              {event.lat != null && event.lng != null && (
                <p style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', margin: '2px 0 0', fontFamily: 'var(--qp-font-mono)' }}>
                  {event.lat.toFixed(4)}, {event.lng.toFixed(4)}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
