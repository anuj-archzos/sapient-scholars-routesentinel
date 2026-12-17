import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = getDb();
    const { id } = await params;
    const shipment = db.prepare(`
      SELECT s.*, v.name as vehicle_name
      FROM shipments s LEFT JOIN vehicles v ON s.vehicle_id = v.id
      WHERE s.id = ? OR s.tracking_number = ?
    `).get(id, id);

    if (!shipment) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const history = db.prepare('SELECT * FROM shipment_history WHERE shipment_id = ? ORDER BY created_at DESC').all((shipment as Record<string, unknown>).id as string);
    return NextResponse.json({ ...(shipment as object), history });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch shipment' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const db = getDb();
    const { id } = await params;
    const body = await req.json();
    const { status, notes, lat, lng, vehicle_id } = body;

    const shipment = db.prepare('SELECT * FROM shipments WHERE id = ?').get(id) as Record<string, unknown> | undefined;
    if (!shipment) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const updates: string[] = ["updated_at = datetime('now')"];
    const values: (string | number | null)[] = [];

    if (status) { updates.push('status = ?'); values.push(status); }
    if (lat !== undefined) { updates.push('current_lat = ?'); values.push(lat); }
    if (lng !== undefined) { updates.push('current_lng = ?'); values.push(lng); }
    if (vehicle_id !== undefined) { updates.push('vehicle_id = ?'); values.push(vehicle_id); }

    values.push(id);
    db.prepare(`UPDATE shipments SET ${updates.join(', ')} WHERE id = ?`).run(...values);

    if (status) {
      db.prepare('INSERT INTO shipment_history (shipment_id, status, notes, lat, lng) VALUES (?, ?, ?, ?, ?)').run(id, status, notes || null, lat !== undefined ? lat : (shipment.current_lat as number | null), lng !== undefined ? lng : (shipment.current_lng as number | null));
    }

    const updated = db.prepare('SELECT s.*, v.name as vehicle_name FROM shipments s LEFT JOIN vehicles v ON s.vehicle_id = v.id WHERE s.id = ?').get(id);
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Failed to update shipment' }, { status: 500 });
  }
}
