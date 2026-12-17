export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { can } from '@/lib/permissions';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    if (!can(session.role, 'view_shipments')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const db = await getDb();

    const totals = await db.queryOne<any>(`
      SELECT
        COUNT(*)::int as total,
        SUM(CASE WHEN status NOT IN ('delivered','exception') THEN 1 ELSE 0 END)::int as active,
        SUM(CASE WHEN status = 'in_transit' THEN 1 ELSE 0 END)::int as in_transit,
        SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END)::int as delivered,
        SUM(CASE WHEN status = 'delayed' THEN 1 ELSE 0 END)::int as delayed
      FROM shipments
    `);

    const va = await db.queryOne<any>(`
      SELECT COUNT(DISTINCT vehicle_id)::int as c FROM shipments
      WHERE vehicle_id IS NOT NULL AND status IN ('dispatched','in_transit','out_for_delivery')
    `);

    const recent = await db.query(`
      SELECT s.tracking_number, s.product, s.status, h.created_at as updated_at
      FROM shipment_history h
      JOIN shipments s ON h.shipment_id = s.id
      ORDER BY h.created_at DESC LIMIT 5
    `);

    return NextResponse.json({ ...totals, vehicles_active: va?.c ?? 0, recent });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
