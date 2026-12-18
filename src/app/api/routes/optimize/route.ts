export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requirePermission } from '@/lib/apiAuth';
import { nearestNeighborTSP, totalRouteDistance, haversineKm } from '@/lib/routeOptimizer';
import type { Shipment } from '@/types';
import type { OptimizedRoute, RouteStop } from '@/types/warehouse';

const AVG_SPEED_KMH = 40; // city delivery average

export async function POST(req: NextRequest) {
  const auth = await requirePermission('view_shipments');
  if (auth.error) return auth.error;

  try {
    const body = await req.json() as { shipment_ids?: string[] };
    const db = await getDb();

    let shipments: Shipment[];

    if (body.shipment_ids && body.shipment_ids.length > 0) {
      const placeholders = body.shipment_ids.map((_, i) => `$${i + 1}`).join(',');
      shipments = await db.query<Shipment>(
        `SELECT * FROM shipments WHERE id IN (${placeholders}) ORDER BY updated_at DESC`,
        body.shipment_ids,
      );
    } else {
      shipments = await db.query<Shipment>(
        `SELECT * FROM shipments WHERE status IN ('dispatched','in_transit','out_for_delivery') ORDER BY priority DESC, updated_at DESC`,
      );
    }

    if (shipments.length < 2) {
      return NextResponse.json(
        { error: 'Need at least 2 active shipments to optimize a route' },
        { status: 400 },
      );
    }

    // Use the first shipment's origin as the depot
    const origin = {
      name: shipments[0].origin,
      lat: Number(shipments[0].origin_lat),
      lng: Number(shipments[0].origin_lng),
    };

    const stops = shipments.map(s => ({
      id: s.id,
      lat: Number(s.destination_lat),
      lng: Number(s.destination_lng),
      priority: s.priority,
      destination: s.destination,
    }));

    // Reject if any two stops share the same destination coordinates
    const seen = new Set<string>();
    for (const stop of stops) {
      const key = `${stop.lat.toFixed(4)},${stop.lng.toFixed(4)}`;
      if (seen.has(key)) {
        return NextResponse.json(
          { error: `Duplicate destination detected: two or more stops share the same location (${stop.destination}). Remove duplicates before optimizing.` },
          { status: 400 },
        );
      }
      seen.add(key);
    }

    // Reject if any stop destination matches the depot origin
    const depotKey = `${origin.lat.toFixed(4)},${origin.lng.toFixed(4)}`;
    for (const stop of stops) {
      const key = `${stop.lat.toFixed(4)},${stop.lng.toFixed(4)}`;
      if (key === depotKey) {
        return NextResponse.json(
          { error: `Stop destination matches the depot origin (${stop.destination}). A route cannot start and end at the same point.` },
          { status: 400 },
        );
      }
    }

    // Original order distance
    const originalOrder = stops.map(s => ({ lat: s.lat, lng: s.lng }));
    const originalDistance = totalRouteDistance(origin, originalOrder);

    // Optimized order
    const optimizedIds = nearestNeighborTSP(origin, stops);
    const shipmentById = Object.fromEntries(shipments.map(s => [s.id, s]));

    let cumulativeKm = 0;
    let prevLat = origin.lat;
    let prevLng = origin.lng;
    let cumulativeMin = 0;

    const routeStops: RouteStop[] = optimizedIds.map(id => {
      const s = shipmentById[id];
      const destLat = Number(s.destination_lat);
      const destLng = Number(s.destination_lng);
      const distKm = haversineKm(prevLat, prevLng, destLat, destLng);
      cumulativeKm += distKm;
      const legMin = Math.round((distKm / AVG_SPEED_KMH) * 60);
      cumulativeMin += legMin;
      prevLat = destLat;
      prevLng = destLng;

      return {
        shipment_id: s.id,
        tracking_number: s.tracking_number,
        destination: s.destination,
        destination_lat: destLat,
        destination_lng: destLng,
        priority: s.priority,
        product: s.product,
        quantity: s.quantity,
        status: s.status,
        distance_from_prev_km: Math.round(distKm * 100) / 100,
        cumulative_distance_km: Math.round(cumulativeKm * 100) / 100,
        estimated_arrival_min: cumulativeMin,
      };
    });

    const totalDistKm = Math.round(cumulativeKm * 100) / 100;
    const origDistKm = Math.round(originalDistance * 100) / 100;
    const savingsKm = Math.max(0, Math.round((origDistKm - totalDistKm) * 100) / 100);
    const savingsPct = origDistKm > 0 ? Math.round((savingsKm / origDistKm) * 1000) / 10 : 0;

    const result: OptimizedRoute = {
      origin_name: origin.name,
      origin_lat: origin.lat,
      origin_lng: origin.lng,
      stops: routeStops,
      total_distance_km: totalDistKm,
      estimated_total_hours: Math.round((cumulativeMin / 60) * 10) / 10,
      original_distance_km: origDistKm,
      savings_km: savingsKm,
      savings_pct: savingsPct,
      algorithm: 'Nearest-Neighbour TSP with priority weighting',
      disclaimer: '[ROUTE SIMULATED] Nearest-Neighbour TSP with priority weighting · Haversine distances · Demonstration only — not live GPS navigation',
    };

    return NextResponse.json(result);
  } catch (e) {
    console.error('[routes/optimize]', e);
    return NextResponse.json({ error: 'Route optimization failed' }, { status: 500 });
  }
}
