'use client';

import { useState, useEffect } from 'react';
import { ShipmentStatus } from '@/types';
import StatusBadge from './StatusBadge';

interface Props {
  shipmentId: string;
  onClose: () => void;
  onStatusUpdate: (id: string, status: string) => void;
}

const PHASES: { label: string; short: string; status: ShipmentStatus }[] = [
  { label: 'Order Received', short: '1', status: 'created' },
  { label: 'Confirmed', short: '2', status: 'confirmed' },
  { label: 'Packed', short: '3', status: 'packed' },
  { label: 'Ready', short: '4', status: 'packed' },
  { label: 'Loading', short: '5', status: 'dispatched' },
  { label: 'Dispatched', short: '6', status: 'dispatched' },
  { label: 'In Transit', short: '7', status: 'in_transit' },
  { label: 'Near Dest.', short: '8', status: 'in_transit' },
  { label: 'Out for Del.', short: '9', status: 'out_for_delivery' },
  { label: 'Delivered', short: '10', status: 'delivered' },
];

const STATUS_TO_PHASE: Record<ShipmentStatus, number> = {
  created: 0, confirmed: 1, packed: 2, dispatched: 4,
  in_transit: 6, out_for_delivery: 8, delivered: 9,
  delayed: 6, exception: 6,
};

export default function ShipmentModal({ shipmentId, onClose, onStatusUpdate }: Props) {
  const [shipment, setShipment] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const reload = () =>
    fetch(`/api/shipments/${shipmentId}`).then(r => r.json()).then(d => { setShipment(d); setLoading(false); });

  useEffect(() => { reload(); }, [shipmentId]);

  const handlePhaseClick = async (phaseIndex: number) => {
    if (!shipment || updating) return;
    const targetStatus = PHASES[phaseIndex].status;
    if (targetStatus === shipment.status) return;
    setUpdating(true);
    await onStatusUpdate(shipment.id as string, targetStatus);
    await reload();
    setUpdating(false);
  };

  const currentPhase = shipment ? (STATUS_TO_PHASE[shipment.status as ShipmentStatus] ?? 0) : 0;

  if (loading) return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(43,43,43,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
      <div className="qp-card" style={{ padding: 32, minWidth: 200, textAlign: 'center' }}>Loading...</div>
    </div>
  );

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(43,43,43,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 16 }} onClick={onClose}>
      <div className="qp-card" style={{ maxWidth: 700, width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--qp-beige-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <img src="/assets/logistics/packaging/shipping-label.svg" alt="" style={{ width: 40, opacity: 0.7 }} />
              <div>
                <div style={{ fontFamily: 'var(--qp-font-mono)', color: 'var(--qp-blue)', fontSize: 13 }}>{shipment?.tracking_number as string}</div>
                <h2 style={{ fontFamily: 'var(--qp-font-display)', fontSize: 18, color: 'var(--qp-charcoal)', margin: 0 }}>{shipment?.product as string}</h2>
              </div>
            </div>
            <div style={{ marginTop: 8 }}><StatusBadge status={shipment?.status as ShipmentStatus} /></div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: 'var(--qp-charcoal-2)', lineHeight: 1 }}>×</button>
        </div>

        {/* 10-Phase Progress Slider */}
        <div style={{ padding: '20px', borderBottom: '1px solid var(--qp-beige-2)' }}>
          <div style={{ marginBottom: 10, fontWeight: 600, fontSize: 13, color: 'var(--qp-charcoal)' }}>
            Shipment Progress — Phase {currentPhase + 1} of 10: <span style={{ color: 'var(--qp-green-dark)' }}>{PHASES[currentPhase].label}</span>
            {updating && <span style={{ marginLeft: 8, fontSize: 11, color: 'var(--qp-charcoal-2)' }}>Updating...</span>}
          </div>
          <div className="phase-track">
            {PHASES.map((phase, i) => {
              const cls = i < currentPhase ? 'past' : i === currentPhase ? 'active' : 'future';
              return (
                <div key={i} className="phase-step">
                  <div className={`phase-dot ${cls}`} onClick={() => handlePhaseClick(i)} title={phase.label}>
                    {phase.short}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 10, color: 'var(--qp-charcoal-2)' }}>
            <span>Order Received</span>
            <span>In Transit</span>
            <span>Delivered</span>
          </div>
          <p style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', marginTop: 8 }}>Click any phase dot to advance or set the shipment status.</p>
        </div>

        {/* Details */}
        <div style={{ padding: '16px 20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, borderBottom: '1px solid var(--qp-beige-2)' }}>
          <div>
            <h3 style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--qp-charcoal-2)', letterSpacing: 1, marginBottom: 8 }}>Shipment</h3>
            <table style={{ width: '100%', fontSize: 13 }}>
              <tbody>
                {[
                  ['Product', shipment?.product as string],
                  ['Quantity', `${shipment?.quantity} units`],
                  ['Priority', shipment?.priority as string],
                  ['Vehicle', (shipment?.vehicle_name as string) || 'Unassigned'],
                  ['ETA', shipment?.expected_delivery ? new Date(shipment.expected_delivery as string).toLocaleString() : '—'],
                ].map(([k, v]) => (
                  <tr key={k as string}><td style={{ padding: '4px 0', color: 'var(--qp-charcoal-2)', width: '40%' }}>{k}</td><td style={{ padding: '4px 0', fontWeight: 500 }}>{v}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3 style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--qp-charcoal-2)', letterSpacing: 1, marginBottom: 8 }}>Location</h3>
            <table style={{ width: '100%', fontSize: 13 }}>
              <tbody>
                {[
                  ['From', shipment?.origin as string],
                  ['To', shipment?.destination as string],
                  ['Position', `${(shipment?.current_lat as number)?.toFixed(4)}, ${(shipment?.current_lng as number)?.toFixed(4)}`],
                ].map(([k, v]) => (
                  <tr key={k as string}><td style={{ padding: '4px 0', color: 'var(--qp-charcoal-2)', width: '30%' }}>{k}</td><td style={{ padding: '4px 0', fontWeight: 500 }}>{v}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Status stamps for key states */}
        {(shipment?.status === 'delivered' || shipment?.status === 'delayed') && (
          <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--qp-beige-2)', display: 'flex', justifyContent: 'center' }}>
            <img
              src={shipment.status === 'delivered' ? '/assets/logistics/packaging/stamp-delivered.svg' : '/assets/logistics/packaging/stamp-delayed.svg'}
              alt={shipment.status as string} style={{ height: 50, opacity: 0.9 }}
            />
          </div>
        )}

        {/* History */}
        {Array.isArray(shipment?.history) && (shipment.history as unknown[]).length > 0 && (
          <div style={{ padding: '16px 20px' }}>
            <h3 style={{ fontSize: 11, textTransform: 'uppercase', color: 'var(--qp-charcoal-2)', letterSpacing: 1, marginBottom: 10 }}>Tracking History</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {(shipment.history as Array<{ id: number; status: ShipmentStatus; notes: string | null; created_at: string }>).map((h) => (
                <div key={h.id} style={{ display: 'flex', gap: 10, fontSize: 13, alignItems: 'flex-start' }}>
                  <div style={{ color: 'var(--qp-charcoal-2)', fontSize: 11, width: 130, flexShrink: 0, paddingTop: 1 }}>{new Date(h.created_at).toLocaleString()}</div>
                  <div><StatusBadge status={h.status} />{h.notes && <span style={{ marginLeft: 8, color: 'var(--qp-charcoal-2)', fontSize: 12 }}>{h.notes}</span>}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
