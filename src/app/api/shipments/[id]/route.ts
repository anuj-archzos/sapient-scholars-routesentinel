export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = await getDb();
    const { id } = await params;
    const shipment = await db.queryOne(
      `SELECT s.*, v.name as vehicle_name FROM shipments s LEFT JOIN vehicles v ON s.vehicle_id = v.id WHERE s.id = $1 OR s.tracking_number = $2`,
      [id, id]
    );
    if (!shipment) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const history = await db.query(
      'SELECT * FROM shipment_history WHERE shipment_id = $1 ORDER BY created_at DESC',
      [(shipment as any).id]
    );
    return NextResponse.json({ ...(shipment as object), history });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to fetch shipment' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = await getDb();
    const { id } = await params;
    const body = await req.json();
    const { status, notes, lat, lng, vehicle_id } = body;

    const shipment = await db.queryOne('SELECT * FROM shipments WHERE id = $1', [id]) as any;
    if (!shipment) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const updates: string[] = ['updated_at = NOW()'];
    const values: unknown[] = [];
    let idx = 1;

    if (status) { updates.push(`status = $${idx++}`); values.push(status); }
    if (lat !== undefined) { updates.push(`current_lat = $${idx++}`); values.push(lat); }
    if (lng !== undefined) { updates.push(`current_lng = $${idx++}`); values.push(lng); }
    if (vehicle_id !== undefined) { updates.push(`vehicle_id = $${idx++}`); values.push(vehicle_id); }
    values.push(id);

    await db.execute(`UPDATE shipments SET ${updates.join(', ')} WHERE id = $${idx}`, values);

    if (status) {
      await db.execute(
        'INSERT INTO shipment_history (shipment_id, status, notes, lat, lng) VALUES ($1, $2, $3, $4, $5)',
        [id, status, notes || null, lat ?? shipment.current_lat, lng ?? shipment.current_lng]
      );
    }

    const updated = await db.queryOne(
      'SELECT s.*, v.name as vehicle_name FROM shipments s LEFT JOIN vehicles v ON s.vehicle_id = v.id WHERE s.id = $1',
      [id]
    );
    return NextResponse.json(updated);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to update shipment' }, { status: 500 });
  }
}
