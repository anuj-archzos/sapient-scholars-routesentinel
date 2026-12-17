import { DashboardStats } from '@/types';

interface Props { stats: DashboardStats & { recent?: unknown[] }; }

const statConfig = [
  { key: 'total', label: 'Total Shipments', color: 'text-white' },
  { key: 'active', label: 'Active', color: 'text-blue-400' },
  { key: 'in_transit', label: 'In Transit', color: 'text-yellow-400' },
  { key: 'delivered', label: 'Delivered', color: 'text-green-400' },
  { key: 'delayed', label: 'Delayed', color: 'text-red-400' },
  { key: 'vehicles_active', label: 'Vehicles Active', color: 'text-purple-400' },
];

export default function StatsBar({ stats }: Props) {
  return (
    <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-6">
      {statConfig.map(({ key, label, color }) => (
        <div key={key} className="bg-gray-900 border border-gray-800 rounded-lg p-4">
          <div className={`text-2xl font-bold ${color}`}>{((stats as unknown as Record<string, unknown>)[key] as number) ?? 0}</div>
          <div className="text-xs text-gray-400 mt-1">{label}</div>
        </div>
      ))}
    </div>
  );
}
