'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Shipment, DashboardStats, Vehicle } from '@/types';
import StatsBar from './StatsBar';
import ShipmentTable from './ShipmentTable';
import ShipmentModal from './ShipmentModal';
import CreateShipmentModal from './CreateShipmentModal';
import LiveMap from './LiveMap';

export default function Dashboard() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [simulating, setSimulating] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'map'>('dashboard');
  const [loading, setLoading] = useState(true);
  const simRef = useRef<NodeJS.Timeout | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search) params.set('search', search);

      const [shipmentsRes, statsRes, vehiclesRes] = await Promise.all([
        fetch(`/api/shipments?${params}`),
        fetch('/api/stats'),
        fetch('/api/vehicles'),
      ]);

      const [shipmentsData, statsData, vehiclesData] = await Promise.all([
        shipmentsRes.json(),
        statsRes.json(),
        vehiclesRes.json(),
      ]);

      setShipments(shipmentsData);
      setStats(statsData);
      setVehicles(vehiclesData);
      setLoading(false);
    } catch (e) {
      console.error('Fetch error:', e);
      setLoading(false);
    }
  }, [statusFilter, search]);

  const runSimTick = useCallback(async () => {
    await fetch('/api/simulate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'tick' }) });
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (simulating) {
      simRef.current = setInterval(runSimTick, 4000);
    } else {
      if (simRef.current) clearInterval(simRef.current);
    }
    return () => { if (simRef.current) clearInterval(simRef.current); };
  }, [simulating, runSimTick]);

  const handleStatusUpdate = async (id: string, status: string) => {
    await fetch(`/api/shipments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchData();
    if (selectedShipment?.id === id) {
      const res = await fetch(`/api/shipments/${id}`);
      setSelectedShipment(await res.json());
    }
  };

  return (
    <div className="min-h-screen bg-gray-950">
      <header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-sm">RS</div>
            <div>
              <h1 className="text-lg font-semibold text-white">RouteSentinel</h1>
              <p className="text-xs text-gray-400">Intelligent Shipment Operations</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-xs">
              <span className={`w-2 h-2 rounded-full ${simulating ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></span>
              <span className="text-gray-400">{simulating ? 'Simulation Active' : 'Simulation Paused'}</span>
              <span className="text-yellow-500 font-medium">[SIMULATED]</span>
            </span>
            <button
              onClick={() => setSimulating(s => !s)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors ${simulating ? 'bg-yellow-600 hover:bg-yellow-700 text-white' : 'bg-green-700 hover:bg-green-800 text-white'}`}
            >
              {simulating ? 'Pause Sim' : 'Resume Sim'}
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-3 py-1.5 rounded text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white transition-colors"
            >
              + New Shipment
            </button>
            <button onClick={fetchData} className="px-3 py-1.5 rounded text-xs font-medium bg-gray-700 hover:bg-gray-600 text-white transition-colors">
              Refresh
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-screen-2xl mx-auto px-6 py-6">
        {stats && <StatsBar stats={stats} />}

        <div className="flex gap-1 mb-6 border-b border-gray-800">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-400 hover:text-gray-200'}`}
          >
            Shipments
          </button>
          <button
            onClick={() => setActiveTab('map')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'map' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-400 hover:text-gray-200'}`}
          >
            Live Map
          </button>
        </div>

        {activeTab === 'dashboard' && (
          <div>
            <div className="flex gap-3 mb-4">
              <input
                type="text"
                placeholder="Search by ID, product, origin, destination..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="flex-1 bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
              />
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              >
                <option value="all">All Statuses</option>
                <option value="created">Created</option>
                <option value="confirmed">Confirmed</option>
                <option value="packed">Packed</option>
                <option value="dispatched">Dispatched</option>
                <option value="in_transit">In Transit</option>
                <option value="out_for_delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
                <option value="delayed">Delayed</option>
                <option value="exception">Exception</option>
              </select>
            </div>

            {loading ? (
              <div className="text-center text-gray-400 py-12">Loading shipments...</div>
            ) : (
              <ShipmentTable
                shipments={shipments}
                onSelect={setSelectedShipment}
                onStatusUpdate={handleStatusUpdate}
              />
            )}
          </div>
        )}

        {activeTab === 'map' && (
          <LiveMap shipments={shipments} vehicles={vehicles} onSelectShipment={setSelectedShipment} />
        )}
      </div>

      {selectedShipment && (
        <ShipmentModal
          shipmentId={selectedShipment.id}
          onClose={() => setSelectedShipment(null)}
          onStatusUpdate={handleStatusUpdate}
        />
      )}

      {showCreateModal && (
        <CreateShipmentModal
          vehicles={vehicles}
          onClose={() => setShowCreateModal(false)}
          onCreate={() => { setShowCreateModal(false); fetchData(); }}
        />
      )}
    </div>
  );
}
