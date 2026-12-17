import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const db = getDb();
    const body = await req.json();
    const { action } = body;

    if (action === 'tick') {
      const activeShipments = db.prepare(`
        SELECT * FROM shipments WHERE status IN ('in_transit', 'out_for_delivery') AND vehicle_id IS NOT NULL
      `).all() as Array<Record<string, number | string | null>>;

      for (const shipment of activeShipments) {
        const dLat = ((shipment.destination_lat as number) - (shipment.current_lat as number)) * 0.08;
        const dLng = ((shipment.destination_lng as number) - (shipment.current_lng as number)) * 0.08;

        const newLat = (shipment.current_lat as number) + dLat + (Math.random() - 0.5) * 0.002;
        const newLng = (shipment.current_lng as number) + dLng + (Math.random() - 0.5) * 0.002;

        const dist = Math.hypot((shipment.destination_lat as number) - newLat, (shipment.destination_lng as number) - newLng);
        const newStatus = dist < 0.01 ? 'out_for_delivery' : (shipment.status as string);

        db.prepare("UPDATE shipments SET current_lat = ?, current_lng = ?, status = ?, updated_at = datetime('now') WHERE id = ?").run(newLat, newLng, newStatus, shipment.id as string);
        db.prepare('UPDATE vehicles SET current_lat = ?, current_lng = ? WHERE id = ?').run(newLat, newLng, shipment.vehicle_id as string);

        if (newStatus !== shipment.status) {
          db.prepare('INSERT INTO shipment_history (shipment_id, status, notes, lat, lng) VALUES (?, ?, ?, ?, ?)').run(shipment.id, newStatus, '[SIMULATED] Status updated automatically', newLat, newLng);
        }
      }

      const updated = db.prepare("SELECT * FROM shipments WHERE status IN ('in_transit', 'out_for_delivery') AND vehicle_id IS NOT NULL").all();
      return NextResponse.json({ simulated: true, updated_count: updated.length, shipments: updated });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Simulation failed' }, { status: 500 });
  }
}
