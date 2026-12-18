'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Shipment } from '@/types';
import type { OptimizedRoute } from '@/types/warehouse';

const PRIORITY_COLORS: Record<string, string> = {
  urgent: '#B5523B',
  high: '#D4A64A',
  normal: '#4A6A85',
  low: '#B8A99A',
};

const STATUS_ACTIVE = ['dispatched', 'in_transit', 'out_for_delivery'];

function PriorityBadge({ priority }: { priority: string }) {
  return (
    <span style={{ fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 3, background: `${PRIORITY_COLORS[priority] ?? '#B8A99A'}22`, color: PRIORITY_COLORS[priority] ?? '#B8A99A', textTransform: 'capitalize' }}>
      {priority}
    </span>
  );
}

function RouteVisualization({ route }: { route: OptimizedRoute }) {
  const W = 480;
  const H = 220;
  const PAD = 32;

  const allLats = [route.origin_lat, ...route.stops.map(s => s.destination_lat)];
  const allLngs = [route.origin_lng, ...route.stops.map(s => s.destination_lng)];
  const minLat = Math.min(...allLats);
  const maxLat = Math.max(...allLats);
  const minLng = Math.min(...allLngs);
  const maxLng = Math.max(...allLngs);
  const latRange = maxLat - minLat || 0.01;
  const lngRange = maxLng - minLng || 0.01;

  const toX = (lng: number) => PAD + ((lng - minLng) / lngRange) * (W - PAD * 2);
  // Latitude increases upward, but SVG y increases downward, so invert
  const toY = (lat: number) => PAD + ((maxLat - lat) / latRange) * (H - PAD * 2);

  const points = [
    { x: toX(route.origin_lng), y: toY(route.origin_lat), label: 'Depot', isOrigin: true, priority: undefined as string | undefined },
    ...route.stops.map((s, i) => ({
      x: toX(s.destination_lng),
      y: toY(s.destination_lat),
      label: `${i + 1}`,
      isOrigin: false,
      priority: s.priority,
    })),
  ];

  const polyline = points.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <div style={{ background: 'var(--qp-beige)', borderRadius: 8, padding: '0.75rem', marginTop: 12 }}>
      <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', marginBottom: 6 }}>Route path (Haversine projection)</div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', maxHeight: 220 }} role="img" aria-label="Optimized delivery route">
        <polyline points={polyline} fill="none" stroke="var(--qp-green-dark)" strokeWidth="1.5" strokeDasharray="4 2" opacity="0.6" />
        {points.map((p, i) => (
          <g key={i}>
            <circle
              cx={p.x} cy={p.y}
              r={p.isOrigin ? 8 : 6}
              fill={p.isOrigin ? 'var(--qp-green-dark)' : (PRIORITY_COLORS[p.priority ?? ''] ?? '#4A6A85')}
              stroke="#fff" strokeWidth="1.5"
            />
            <text x={p.x} y={p.y + (p.isOrigin ? -11 : -9)} textAnchor="middle" fontSize="9" fill="var(--qp-charcoal)" fontWeight="700">
              {p.label}
            </text>
          </g>
        ))}
      </svg>
      <div style={{ display: 'flex', gap: 12, marginTop: 6, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 10, color: 'var(--qp-charcoal-2)', display: 'flex', alignItems: 'center', gap: 4 }}>
          <svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="var(--qp-green-dark)" /></svg>
          Depot
        </span>
        {Object.entries(PRIORITY_COLORS).map(([p, c]) => (
          <span key={p} style={{ fontSize: 10, color: 'var(--qp-charcoal-2)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <svg width="12" height="12"><circle cx="6" cy="6" r="5" fill={c} /></svg>
            {p}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function RouteOptimizerSection() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [loadingShipments, setLoadingShipments] = useState(true);
  const [optimizing, setOptimizing] = useState(false);
  const [route, setRoute] = useState<OptimizedRoute | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadShipments = useCallback(async () => {
    setLoadingShipments(true);
    try {
      const statuses = STATUS_ACTIVE.map(s => `status=${s}`).join('&');
      const results = await Promise.all(
        STATUS_ACTIVE.map(s => fetch(`/api/shipments?status=${s}`).then(r => r.json() as Promise<Shipment[]>))
      );
      const all = results.flat();
      // Deduplicate by id
      const seen = new Set<string>();
      const unique = all.filter(s => { if (seen.has(s.id)) return false; seen.add(s.id); return true; });
      setShipments(unique);
      // Auto-select all by default
      setSelectedIds(new Set(unique.map(s => s.id)));
    } catch {
      setError('Failed to load shipments');
    } finally {
      setLoadingShipments(false);
    }
  }, []);

  useEffect(() => { loadShipments(); }, [loadShipments]);

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAll = () => setSelectedIds(new Set(shipments.map(s => s.id)));
  const clearAll = () => setSelectedIds(new Set());

  const optimize = async () => {
    if (selectedIds.size < 2) return;
    // Client-side: check for duplicate destinations among selected stops
    const selected = shipments.filter(s => selectedIds.has(s.id));
    const destKeys = selected.map(s => `${Number(s.destination_lat).toFixed(4)},${Number(s.destination_lng).toFixed(4)}`);
    const dupes = destKeys.filter((k, i) => destKeys.indexOf(k) !== i);
    if (dupes.length > 0) {
      const dupName = selected.find(s => dupes.includes(`${Number(s.destination_lat).toFixed(4)},${Number(s.destination_lng).toFixed(4)}`))?.destination;
      setError(`Duplicate destination detected: two or more selected stops share the same location (${dupName}). Deselect one before optimizing.`);
      return;
    }
    setOptimizing(true);
    setError(null);
    setRoute(null);
    try {
      const res = await fetch('/api/routes/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shipment_ids: Array.from(selectedIds) }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Optimization failed');
      setRoute(await res.json());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setOptimizing(false);
    }
  };

  const hasEnough = selectedIds.size >= 2;

  return (
    <div>
      {/* Header */}
      <div className="qp-card overflow-hidden mb-6">
        <div style={{ background: 'linear-gradient(135deg, #1E3A5F 0%, #0F2440 100%)', padding: '2rem', color: 'white' }}>
          <h2 style={{ fontFamily: 'var(--qp-font-display)', fontSize: 24, marginBottom: 4 }}>
            Route Optimizer — Delivery Planning
          </h2>
          <p style={{ fontSize: 13, opacity: 0.8 }}>
            Checkpoint 4 · Nearest-Neighbour TSP with priority weighting · Haversine distance calculation · Multi-stop delivery sequencing
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 1fr) minmax(280px, 2fr)', gap: '1.25rem', alignItems: 'start' }}>
        {/* Left: Shipment selector */}
        <div>
          <div className="qp-card" style={{ padding: '1.1rem 1.2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--qp-charcoal)' }}>Select Delivery Stops</h3>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={selectAll} style={{ fontSize: 11, padding: '3px 8px', border: '1px solid var(--qp-beige-2)', borderRadius: 4, background: 'white', cursor: 'pointer' }}>All</button>
                <button onClick={clearAll} style={{ fontSize: 11, padding: '3px 8px', border: '1px solid var(--qp-beige-2)', borderRadius: 4, background: 'white', cursor: 'pointer' }}>Clear</button>
              </div>
            </div>

            {loadingShipments && (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--qp-charcoal-2)', fontSize: 13 }}>Loading active shipments…</div>
            )}

            {!loadingShipments && shipments.length === 0 && (
              <div style={{ padding: '1.5rem', background: '#EFF6FF', borderRadius: 7, fontSize: 13, color: '#1E40AF', textAlign: 'center' }}>
                No active shipments (dispatched / in transit / out for delivery)
              </div>
            )}

            {!loadingShipments && shipments.length === 1 && (
              <div style={{ padding: '1rem', background: '#FEF3C7', borderRadius: 7, fontSize: 13, color: '#78580A' }}>
                Only 1 active shipment found. At least 2 stops are required to optimize a route.
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {shipments.map(s => (
                <label key={s.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '8px 6px', borderRadius: 6, cursor: 'pointer', background: selectedIds.has(s.id) ? 'var(--qp-beige)' : 'transparent', transition: 'background 0.1s' }}>
                  <input
                    type="checkbox"
                    checked={selectedIds.has(s.id)}
                    onChange={() => toggleSelect(s.id)}
                    style={{ marginTop: 2, flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'var(--qp-font-mono)', color: 'var(--qp-blue)' }}>{s.tracking_number}</span>
                      <PriorityBadge priority={s.priority} />
                      <span style={{ fontSize: 10, color: 'var(--qp-charcoal-2)', textTransform: 'capitalize' }}>{s.status.replace(/_/g, ' ')}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--qp-charcoal)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      → {s.destination}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--qp-charcoal-2)' }}>{s.product} · {s.quantity} units</div>
                  </div>
                </label>
              ))}
            </div>

            <div style={{ marginTop: 14, borderTop: '1px solid var(--qp-beige)', paddingTop: 12 }}>
              <div style={{ fontSize: 12, color: 'var(--qp-charcoal-2)', marginBottom: 8 }}>
                {selectedIds.size} stop{selectedIds.size !== 1 ? 's' : ''} selected
                {!hasEnough && selectedIds.size > 0 && ' (need at least 2)'}
              </div>
              <button
                onClick={optimize}
                disabled={!hasEnough || optimizing}
                style={{
                  width: '100%', padding: '9px', fontSize: 13, fontWeight: 700,
                  borderRadius: 7, border: 'none', cursor: hasEnough && !optimizing ? 'pointer' : 'not-allowed',
                  background: hasEnough && !optimizing ? '#1E3A5F' : 'var(--qp-beige-2)',
                  color: hasEnough && !optimizing ? '#fff' : 'var(--qp-charcoal-2)',
                  transition: 'background 0.15s',
                }}
              >
                {optimizing ? '⚙ Optimizing…' : '▶ Optimize Route'}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Results */}
        <div>
          {!route && !optimizing && !error && (
            <div className="qp-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🗺️</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--qp-charcoal)', marginBottom: 6 }}>Ready to Optimize</div>
              <div style={{ fontSize: 13, color: 'var(--qp-charcoal-2)' }}>Select at least 2 stops and click Optimize Route to compute the most efficient delivery sequence.</div>
              <div style={{ marginTop: 16, fontSize: 11, color: 'var(--qp-charcoal-2)', background: 'var(--qp-beige)', padding: '8px 12px', borderRadius: 6, display: 'inline-block' }}>
                Algorithm: Nearest-Neighbour TSP · Priority weighting · Haversine distances
              </div>
            </div>
          )}

          {optimizing && (
            <div className="qp-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
              <div style={{ fontSize: 13, color: 'var(--qp-charcoal-2)' }}>Running nearest-neighbour optimization…</div>
            </div>
          )}

          {error && (
            <div style={{ padding: '1rem 1.2rem', background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 8, color: '#991B1B', fontSize: 13 }}>
              {error}
            </div>
          )}

          {route && (
            <div>
              {/* Summary */}
              <div className="qp-card" style={{ padding: '1rem 1.2rem', marginBottom: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 12 }}>
                  {[
                    { label: 'Optimized Distance', value: `${route.total_distance_km.toFixed(1)} km`, color: '#1E3A5F' },
                    { label: 'Original Distance', value: `${route.original_distance_km.toFixed(1)} km`, color: 'var(--qp-charcoal-2)' },
                    { label: 'Distance Saved', value: `${route.savings_km.toFixed(1)} km (${route.savings_pct}%)`, color: '#5E7D5A' },
                    { label: 'Est. Total Time', value: `${route.estimated_total_hours.toFixed(1)} hrs`, color: 'var(--qp-charcoal)' },
                    { label: 'Total Stops', value: route.stops.length, color: 'var(--qp-charcoal)' },
                  ].map(k => (
                    <div key={k.label} style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '1.1rem', fontWeight: 800, color: k.color }}>{k.value}</div>
                      <div style={{ fontSize: 10, color: 'var(--qp-charcoal-2)', marginTop: 2 }}>{k.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Disclaimer */}
              <div style={{ background: '#FFFBEB', border: '1px solid #FCD34D', borderRadius: 7, padding: '8px 12px', marginBottom: '1rem', fontSize: 11, color: '#78580A' }}>
                {route.disclaimer}
              </div>

              {/* Stop list */}
              <div className="qp-card" style={{ padding: '1rem 1.2rem', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--qp-charcoal)', marginBottom: 12 }}>
                  Optimized Stop Order
                  <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 400, color: 'var(--qp-charcoal-2)' }}>from {route.origin_name}</span>
                </h3>
                {route.stops.map((stop, i) => (
                  <div key={stop.shipment_id} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--qp-beige)', alignItems: 'flex-start' }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#1E3A5F', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, flexShrink: 0 }}>
                      {i + 1}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--qp-charcoal)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{stop.destination}</span>
                        <PriorityBadge priority={stop.priority} />
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--qp-charcoal-2)', marginTop: 2 }}>
                        {stop.tracking_number} · {stop.product} · {stop.quantity} units
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: '#1E3A5F' }}>+{stop.distance_from_prev_km.toFixed(1)} km</div>
                      <div style={{ fontSize: 10, color: 'var(--qp-charcoal-2)' }}>{stop.cumulative_distance_km.toFixed(1)} km total</div>
                      <div style={{ fontSize: 10, color: 'var(--qp-charcoal-2)' }}>~{stop.estimated_arrival_min} min</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* SVG visualization */}
              <div className="qp-card" style={{ padding: '1rem 1.2rem' }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--qp-charcoal)', marginBottom: 4 }}>Route Visualization</h3>
                <RouteVisualization route={route} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
