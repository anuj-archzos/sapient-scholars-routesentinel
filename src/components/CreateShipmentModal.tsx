'use client';

import { useState } from 'react';
import { Vehicle } from '@/types';

interface Props {
  vehicles: Vehicle[];
  onClose: () => void;
  onCreate: () => void;
}

const LOCATIONS = [
  { name: 'Scranton Warehouse', lat: 12.9716, lng: 77.5946 },
  { name: 'Whitefield Depot', lat: 12.9698, lng: 77.7500 },
  { name: 'Electronic City Hub', lat: 12.8456, lng: 77.6603 },
  { name: 'HSR Layout Store', lat: 12.9116, lng: 77.6474 },
  { name: 'Koramangala Office', lat: 12.9352, lng: 77.6245 },
  { name: 'MG Road Office', lat: 12.9754, lng: 77.6069 },
  { name: 'Indiranagar Branch', lat: 12.9784, lng: 77.6408 },
  { name: 'Jayanagar Office', lat: 12.9299, lng: 77.5831 },
];

export default function CreateShipmentModal({ vehicles, onClose, onCreate }: Props) {
  const [form, setForm] = useState({
    product: '',
    quantity: 100,
    origin: '',
    origin_lat: 0,
    origin_lng: 0,
    destination: '',
    destination_lat: 0,
    destination_lng: 0,
    priority: 'normal',
    vehicle_id: '',
    expected_delivery: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const setLocation = (field: 'origin' | 'destination', name: string) => {
    const loc = LOCATIONS.find(l => l.name === name);
    if (!loc) return;
    setForm(f => ({
      ...f,
      [field]: name,
      [`${field}_lat`]: loc.lat,
      [`${field}_lng`]: loc.lng,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.product || !form.origin || !form.destination) { setError('Please fill all required fields.'); return; }
    setSubmitting(true);
    try {
      const res = await fetch('/api/shipments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) { const d = await res.json(); setError(d.error || 'Failed'); setSubmitting(false); return; }
      onCreate();
    } catch {
      setError('Network error');
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-900 border border-gray-700 rounded-xl max-w-lg w-full" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-800 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">New Shipment</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl">×</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="text-red-400 text-sm bg-red-900/20 border border-red-800 rounded px-3 py-2">{error}</div>}

          <div>
            <label className="block text-xs text-gray-400 mb-1">Product *</label>
            <input
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              value={form.product} onChange={e => setForm(f => ({ ...f, product: e.target.value }))}
              placeholder="e.g. A4 Copy Paper" required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Quantity *</label>
              <input
                type="number" min={1}
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Priority</label>
              <select
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Origin *</label>
            <select
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              value={form.origin} onChange={e => setLocation('origin', e.target.value)} required
            >
              <option value="">Select origin...</option>
              {LOCATIONS.map(l => <option key={l.name} value={l.name}>{l.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Destination *</label>
            <select
              className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
              value={form.destination} onChange={e => setLocation('destination', e.target.value)} required
            >
              <option value="">Select destination...</option>
              {LOCATIONS.map(l => <option key={l.name} value={l.name}>{l.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Vehicle (optional)</label>
              <select
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                value={form.vehicle_id} onChange={e => setForm(f => ({ ...f, vehicle_id: e.target.value }))}
              >
                <option value="">Unassigned</option>
                {vehicles.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Expected Delivery</label>
              <input
                type="datetime-local"
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                value={form.expected_delivery} onChange={e => setForm(f => ({ ...f, expected_delivery: e.target.value }))}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded text-sm transition-colors">Cancel</button>
            <button type="submit" disabled={submitting} className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white rounded text-sm font-medium transition-colors">
              {submitting ? 'Creating...' : 'Create Shipment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
