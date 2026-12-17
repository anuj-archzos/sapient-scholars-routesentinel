import { ShipmentStatus } from '@/types';

const STATUS_CONFIG: Record<ShipmentStatus, { label: string; classes: string }> = {
  created: { label: 'Created', classes: 'bg-gray-800 text-gray-300' },
  confirmed: { label: 'Confirmed', classes: 'bg-blue-900/40 text-blue-300' },
  packed: { label: 'Packed', classes: 'bg-indigo-900/40 text-indigo-300' },
  dispatched: { label: 'Dispatched', classes: 'bg-purple-900/40 text-purple-300' },
  in_transit: { label: 'In Transit', classes: 'bg-yellow-900/40 text-yellow-300' },
  out_for_delivery: { label: 'Out for Delivery', classes: 'bg-orange-900/40 text-orange-300' },
  delivered: { label: 'Delivered', classes: 'bg-green-900/40 text-green-300' },
  delayed: { label: 'Delayed', classes: 'bg-red-900/40 text-red-300' },
  exception: { label: 'Exception', classes: 'bg-red-900/60 text-red-200' },
};

export default function StatusBadge({ status }: { status: ShipmentStatus }) {
  const config = STATUS_CONFIG[status] || { label: status, classes: 'bg-gray-800 text-gray-300' };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded ${config.classes}`}>
      {config.label}
    </span>
  );
}
