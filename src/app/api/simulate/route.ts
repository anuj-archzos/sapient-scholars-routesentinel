export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const db = await getDb();
    const body = await req.json();
    const { action } = body;

    if (action === 'tick') {
      const activeShipments = await db.query<any>(`
        SELECT * FROM shipments WHERE status IN ('in_transit', 'out_for_delivery') AND vehicle_id IS NOT NULL
      `);

      for (const s of activeShipments) {
        const dLat = (s.destination_lat - s.current_lat) * 0.08;
        const dLng = (s.destination_lng - s.current_lng) * 0.08;
        const newLat = s.current_lat + dLat + (Math.random() - 0.5) * 0.002;
        const newLng = s.current_lng + dLng + (Math.random() - 0.5) * 0.002;
        const dist = Math.hypot(s.destination_lat - newLat, s.destination_lng - newLng);
        const newStatus = dist < 0.01 ? 'out_for_delivery' : s.status;

        await db.execute(
          'UPDATE shipments SET current_lat = $1, current_lng = $2, status = $3, updated_at = NOW() WHERE id = $4',
          [newLat, newLng, newStatus, s.id]
        );
        await db.execute('UPDATE vehicles SET current_lat = $1, current_lng = $2 WHERE id = $3', [newLat, newLng, s.vehicle_id]);

        if (newStatus !== s.status) {
          await db.execute(
            'INSERT INTO shipment_history (shipment_id, status, notes, lat, lng) VALUES ($1, $2, $3, $4, $5)',
            [s.id, newStatus, '[SIMULATED] Status updated automatically', newLat, newLng]
          );
        }
      }

      return NextResponse.json({ simulated: true, updated_count: activeShipments.length });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Simulation failed' }, { status: 500 });
  }
}
