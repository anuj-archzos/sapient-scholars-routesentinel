'use client';

import { useState } from 'react';

interface Props {
  productId: string;
  productName: string;
  currentStock: number;
  unit: string;
  onClose: () => void;
  onDone: () => void;
}

export default function StockAdjustModal({ productId, productName, currentStock, unit, onClose, onDone }: Props) {
  const [movType, setMovType] = useState<'inbound' | 'outbound' | 'adjustment' | 'return'>('inbound');
  const [qty, setQty] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    const q = parseInt(qty);
    if (!q || q <= 0) { setError('Enter a valid positive quantity.'); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/inventory/movements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, movement_type: movType, quantity: q, notes, performed_by: 'operator' }),
      });
      if (!res.ok) { const d = await res.json(); setError(d.error ?? 'Failed'); setLoading(false); return; }
      onDone();
    } catch { setError('Network error'); setLoading(false); }
  };

  const MOV_LABELS = { inbound: 'Inbound (stock received)', outbound: 'Outbound (stock dispatched)', adjustment: 'Adjustment (correction)', return: 'Return (goods returned)' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="qp-card" style={{ width: 420, padding: '1.5rem', background: 'var(--qp-paper)' }}>
        <h2 style={{ fontFamily: 'var(--qp-font-display)', fontSize: 18, color: 'var(--qp-green-dark)', marginBottom: 4 }}>Adjust Stock</h2>
        <p style={{ fontSize: 13, color: 'var(--qp-charcoal-2)', marginBottom: 16 }}>{productName} · Current: <strong>{currentStock} {unit}</strong></p>

        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--qp-charcoal)', display: 'block', marginBottom: 4 }}>Movement Type</label>
          <select value={movType} onChange={e => setMovType(e.target.value as typeof movType)}
            style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--qp-beige-2)', borderRadius: 6, fontSize: 13, background: 'white' }}>
            {(Object.keys(MOV_LABELS) as Array<keyof typeof MOV_LABELS>).map(k => (
              <option key={k} value={k}>{MOV_LABELS[k]}</option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--qp-charcoal)', display: 'block', marginBottom: 4 }}>Quantity ({unit})</label>
          <input type="number" min="1" value={qty} onChange={e => setQty(e.target.value)}
            placeholder="Enter quantity"
            style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--qp-beige-2)', borderRadius: 6, fontSize: 13 }} />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--qp-charcoal)', display: 'block', marginBottom: 4 }}>Notes (optional)</label>
          <input type="text" value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="Reason or reference..."
            style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--qp-beige-2)', borderRadius: 6, fontSize: 13 }} />
        </div>

        {error && <p style={{ color: 'var(--qp-red)', fontSize: 12, marginBottom: 12 }}>{error}</p>}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '0.5rem 1rem', border: '1px solid var(--qp-beige-2)', borderRadius: 6, background: 'white', cursor: 'pointer', fontSize: 13 }}>Cancel</button>
          <button onClick={submit} disabled={loading}
            style={{ padding: '0.5rem 1.25rem', border: 'none', borderRadius: 6, background: 'var(--qp-green-dark)', color: 'white', cursor: loading ? 'not-allowed' : 'pointer', fontSize: 13, fontWeight: 600 }}>
            {loading ? 'Saving…' : 'Record Movement'}
          </button>
        </div>
      </div>
    </div>
  );
}
