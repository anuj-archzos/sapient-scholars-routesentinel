import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const stats = db.prepare(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status NOT IN ('delivered', 'exception') THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 'in_transit' THEN 1 ELSE 0 END) as in_transit,
        SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) as delivered,
        SUM(CASE WHEN status = 'delayed' THEN 1 ELSE 0 END) as delayed
      FROM shipments
    `).get() as Record<string, number>;

    const vehicles_active = (db.prepare(`SELECT COUNT(DISTINCT vehicle_id) as c FROM shipments WHERE vehicle_id IS NOT NULL AND status IN ('dispatched','in_transit','out_for_delivery')`).get() as { c: number }).c;

    const recent = db.prepare(`
      SELECT s.tracking_number, s.product, s.status, h.created_at as updated_at
      FROM shipment_history h
      JOIN shipments s ON h.shipment_id = s.id
      ORDER BY h.created_at DESC LIMIT 5
    `).all();

    return NextResponse.json({ ...stats, vehicles_active, recent });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
