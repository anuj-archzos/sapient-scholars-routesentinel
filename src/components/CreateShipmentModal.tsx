'use client';

import { useState } from 'react';
import { Vehicle } from '@/types';

const LOCATIONS = [
  { name: 'Rajajinagar Depot', lat: 12.9716, lng: 77.5946 },
  { name: 'Whitefield Depot', lat: 12.9698, lng: 77.7500 },
  { name: 'Electronic City Hub', lat: 12.8456, lng: 77.6603 },
  { name: 'HSR Layout Store', lat: 12.9116, lng: 77.6474 },
  { name: 'Koramangala Office', lat: 12.9352, lng: 77.6245 },
  { name: 'MG Road Office', lat: 12.9754, lng: 77.6069 },
  { name: 'Indiranagar Branch', lat: 12.9784, lng: 77.6408 },
  { name: 'Jayanagar Office', lat: 12.9299, lng: 77.5831 },
];

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '8px 12px', fontSize: 13,
  border: '1px solid var(--qp-beige-2)', borderRadius: 6,
  backgroundColor: 'white', outline: 'none', color: 'var(--qp-charcoal)',
};

export default function CreateShipmentModal({ vehicles, onClose, onCreate }: { vehicles: Vehicle[]; onClose: () => void; onCreate: () => void }) {
  const [form, setForm] = useState({ product: '', quantity: 100, origin: '', origin_lat: 0, origin_lng: 0, destination: '', destination_lat: 0, destination_lng: 0, priority: 'normal', vehicle_id: '', expected_delivery: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const setLoc = (field: 'origin' | 'destination', name: string) => {
    const l = LOCATIONS.find(x => x.name === name);
    if (!l) return;
    setForm(f => ({ ...f, [field]: name, [`${field}_lat`]: l.lat, [`${field}_lng`]: l.lng }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.product || !form.origin || !form.destination) { setError('Please fill all required fields.'); return; }
    if (form.origin === form.destination) { setError('Origin and destination cannot be the same location.'); return; }
    setSubmitting(true);
    const res = await fetch('/api/shipments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    if (!res.ok) { const d = await res.json(); setError(d.error || 'Failed'); setSubmitting(false); return; }
    onCreate();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(43,43,43,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 16 }} onClick={onClose}>
      <div className="qp-card" style={{ maxWidth: 480, width: '100%', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--qp-beige-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <img src="/assets/icons/clipboard.svg" alt="" style={{ width: 20 }} />
            <h2 style={{ fontFamily: 'var(--qp-font-display)', fontSize: 18, margin: 0 }}>New Shipment</h2>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 24, cursor: 'pointer', color: 'var(--qp-charcoal-2)' }}>×</button>
        </div>
        <form onSubmit={submit} style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {error && <div style={{ padding: '8px 12px', backgroundColor: '#fee2e2', color: 'var(--qp-red)', borderRadius: 6, fontSize: 13 }}>{error}</div>}
          <div>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--qp-charcoal-2)', marginBottom: 4 }}>Product *</label>
            <input style={inputStyle} value={form.product} onChange={e => setForm(f => ({ ...f, product: e.target.value }))} placeholder="e.g. A4 Copy Paper" required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--qp-charcoal-2)', marginBottom: 4 }}>Quantity *</label>
              <input type="number" min={1} style={inputStyle} value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--qp-charcoal-2)', marginBottom: 4 }}>Priority</label>
              <select style={inputStyle} value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                {['low','normal','high','urgent'].map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--qp-charcoal-2)', marginBottom: 4 }}>Origin *</label>
            <select style={inputStyle} value={form.origin} onChange={e => setLoc('origin', e.target.value)} required>
              <option value="">Select origin...</option>
              {LOCATIONS.map(l => <option key={l.name} value={l.name}>{l.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--qp-charcoal-2)', marginBottom: 4 }}>Destination *</label>
            <select style={inputStyle} value={form.destination} onChange={e => setLoc('destination', e.target.value)} required>
              <option value="">Select destination...</option>
              {LOCATIONS.map(l => <option key={l.name} value={l.name}>{l.name}</option>)}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--qp-charcoal-2)', marginBottom: 4 }}>Vehicle</label>
              <select style={inputStyle} value={form.vehicle_id} onChange={e => setForm(f => ({ ...f, vehicle_id: e.target.value }))}>
                <option value="">Unassigned</option>
                {vehicles.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, color: 'var(--qp-charcoal-2)', marginBottom: 4 }}>Expected Delivery</label>
              <input type="datetime-local" style={inputStyle} value={form.expected_delivery} onChange={e => setForm(f => ({ ...f, expected_delivery: e.target.value }))} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '8px', border: '1px solid var(--qp-beige-2)', borderRadius: 6, backgroundColor: 'white', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
            <button type="submit" disabled={submitting} style={{ flex: 1, padding: '8px', backgroundColor: 'var(--qp-green)', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>{submitting ? 'Creating...' : 'Create Shipment'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
