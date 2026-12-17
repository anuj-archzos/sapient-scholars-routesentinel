import { Shipment } from '@/types';
import StatusBadge from './StatusBadge';

interface Props {
  shipments: Shipment[];
  onSelect: (s: Shipment) => void;
  onStatusUpdate: (id: string, status: string) => void;
}

const NEXT_STATUS: Record<string, string> = {
  created: 'confirmed',
  confirmed: 'packed',
  packed: 'dispatched',
  dispatched: 'in_transit',
  in_transit: 'out_for_delivery',
  out_for_delivery: 'delivered',
};

export default function ShipmentTable({ shipments, onSelect, onStatusUpdate }: Props) {
  if (shipments.length === 0) {
    return <div className="text-center text-gray-500 py-12 bg-gray-900 rounded-lg border border-gray-800">No shipments found.</div>;
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-800 text-gray-400 text-xs uppercase">
            <th className="px-4 py-3 text-left">Tracking #</th>
            <th className="px-4 py-3 text-left">Product</th>
            <th className="px-4 py-3 text-left">Origin → Destination</th>
            <th className="px-4 py-3 text-left">Status</th>
            <th className="px-4 py-3 text-left">Priority</th>
            <th className="px-4 py-3 text-left">Vehicle</th>
            <th className="px-4 py-3 text-left">ETA</th>
            <th className="px-4 py-3 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {shipments.map(s => (
            <tr
              key={s.id}
              className="border-b border-gray-800 hover:bg-gray-800/50 cursor-pointer transition-colors"
              onClick={() => onSelect(s)}
            >
              <td className="px-4 py-3 font-mono text-blue-400 font-medium">{s.tracking_number}</td>
              <td className="px-4 py-3 text-gray-200">{s.product} <span className="text-gray-500">×{s.quantity}</span></td>
              <td className="px-4 py-3 text-gray-300">
                <span className="text-gray-400">{s.origin}</span>
                <span className="text-gray-600 mx-1">→</span>
                <span>{s.destination}</span>
              </td>
              <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
              <td className="px-4 py-3">
                <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                  s.priority === 'urgent' ? 'bg-red-900/40 text-red-400' :
                  s.priority === 'high' ? 'bg-orange-900/40 text-orange-400' :
                  s.priority === 'normal' ? 'bg-gray-800 text-gray-400' :
                  'bg-gray-800 text-gray-500'
                }`}>{s.priority}</span>
              </td>
              <td className="px-4 py-3 text-gray-400">{s.vehicle_name || '—'}</td>
              <td className="px-4 py-3 text-gray-400 text-xs">
                {s.expected_delivery ? new Date(s.expected_delivery).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
              </td>
              <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                {NEXT_STATUS[s.status] && (
                  <button
                    onClick={() => onStatusUpdate(s.id, NEXT_STATUS[s.status])}
                    className="text-xs px-2 py-1 bg-blue-800/40 hover:bg-blue-700/60 text-blue-300 rounded transition-colors"
                  >
                    → {NEXT_STATUS[s.status].replace('_', ' ')}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
