'use client';

import { useState, useEffect } from 'react';
import { ShipmentStatus } from '@/types';
import StatusBadge from './StatusBadge';

interface Props {
  shipmentId: string;
  onClose: () => void;
  onStatusUpdate: (id: string, status: string) => void;
}

const ALL_STATUSES: ShipmentStatus[] = ['created', 'confirmed', 'packed', 'dispatched', 'in_transit', 'out_for_delivery', 'delivered', 'delayed', 'exception'];

export default function ShipmentModal({ shipmentId, onClose, onStatusUpdate }: Props) {
  const [shipment, setShipment] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    fetch(`/api/shipments/${shipmentId}`)
      .then(r => r.json())
      .then(d => { setShipment(d); setLoading(false); });
  }, [shipmentId]);

  const handleUpdate = async () => {
    if (!newStatus || !shipment || newStatus === shipment.status) return;
    await onStatusUpdate(shipment.id as string, newStatus);
    const res = await fetch(`/api/shipments/${shipmentId}`);
    setShipment(await res.json());
    setNewStatus('');
  };

  if (loading) return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-xl p-8 text-gray-300">Loading...</div>
    </div>
  );

  if (!shipment) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-900 border border-gray-700 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-800 flex items-start justify-between">
          <div>
            <div className="font-mono text-blue-400 text-sm">{shipment.tracking_number as string}</div>
            <h2 className="text-xl font-semibold text-white mt-1">{shipment.product as string}</h2>
            <div className="mt-2"><StatusBadge status={shipment.status as ShipmentStatus} /></div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl">×</button>
        </div>

        <div className="p-6 grid grid-cols-2 gap-6">
          <div>
            <h3 className="text-xs uppercase text-gray-500 mb-3 font-medium">Shipment Details</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-gray-400">Product</dt><dd className="text-gray-200">{shipment.product as string}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-400">Quantity</dt><dd className="text-gray-200">{shipment.quantity as number} units</dd></div>
              <div className="flex justify-between"><dt className="text-gray-400">Priority</dt><dd className="text-gray-200 capitalize">{shipment.priority as string}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-400">Vehicle</dt><dd className="text-gray-200">{(shipment.vehicle_name as string) || 'Unassigned'}</dd></div>
              <div className="flex justify-between"><dt className="text-gray-400">ETA</dt><dd className="text-gray-200">{shipment.expected_delivery ? new Date(shipment.expected_delivery as string).toLocaleString() : '—'}</dd></div>
            </dl>
          </div>

          <div>
            <h3 className="text-xs uppercase text-gray-500 mb-3 font-medium">Location</h3>
            <dl className="space-y-2 text-sm">
              <div><dt className="text-gray-400 mb-1">Origin</dt><dd className="text-gray-200">{shipment.origin as string}</dd></div>
              <div><dt className="text-gray-400 mb-1">Destination</dt><dd className="text-gray-200">{shipment.destination as string}</dd></div>
              <div><dt className="text-gray-400 mb-1">Current Position</dt><dd className="text-gray-200 font-mono text-xs">{(shipment.current_lat as number)?.toFixed(4)}, {(shipment.current_lng as number)?.toFixed(4)}</dd></div>
            </dl>
          </div>
        </div>

        <div className="px-6 pb-6">
          <h3 className="text-xs uppercase text-gray-500 mb-3 font-medium">Update Status</h3>
          <div className="flex gap-2">
            <select
              value={newStatus}
              onChange={e => setNewStatus(e.target.value)}
              className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            >
              <option value="">Select new status...</option>
              {ALL_STATUSES.filter(s => s !== shipment.status).map(s => (
                <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
              ))}
            </select>
            <button
              onClick={handleUpdate}
              disabled={!newStatus}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm rounded transition-colors"
            >
              Update
            </button>
          </div>
        </div>

        {Array.isArray(shipment.history) && shipment.history.length > 0 && (
          <div className="px-6 pb-6">
            <h3 className="text-xs uppercase text-gray-500 mb-3 font-medium">Tracking History</h3>
            <div className="space-y-2">
              {(shipment.history as Array<Record<string, unknown>>).map((h) => (
                <div key={h.id as number} className="flex gap-3 text-sm">
                  <div className="text-gray-500 text-xs w-36 shrink-0">{new Date(h.created_at as string).toLocaleString()}</div>
                  <div>
                    <StatusBadge status={h.status as ShipmentStatus} />
                    {h.notes != null && <span className="ml-2 text-gray-400 text-xs">{String(h.notes)}</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
