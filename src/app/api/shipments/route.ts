export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { can } from '@/lib/permissions';
import { v4 as uuidv4 } from 'uuid';

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    if (!can(session.role, 'view_shipments')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const db = await getDb();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    let query = `
      SELECT s.*, v.name as vehicle_name
      FROM shipments s
      LEFT JOIN vehicles v ON s.vehicle_id = v.id
    `;
    const params: unknown[] = [];
    const conditions: string[] = [];
    let idx = 1;

    if (status && status !== 'all') {
      conditions.push(`s.status = $${idx++}`);
      params.push(status);
    }
    if (search) {
      conditions.push(`(s.tracking_number ILIKE $${idx} OR s.product ILIKE $${idx + 1} OR s.origin ILIKE $${idx + 2} OR s.destination ILIKE $${idx + 3})`);
      const like = `%${search}%`;
      params.push(like, like, like, like);
      idx += 4;
    }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY s.updated_at DESC';

    const shipments = await db.query(query, params);
    return NextResponse.json(shipments);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to fetch shipments' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    if (!can(session.role, 'create_shipment')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const db = await getDb();
    const body = await req.json();
    const { product, quantity, origin, origin_lat, origin_lng, destination, destination_lat, destination_lng, priority, vehicle_id, expected_delivery } = body;

    if (!product || !quantity || !origin || !destination) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    if (origin === destination) {
      return NextResponse.json({ error: 'Origin and destination cannot be the same location.' }, { status: 400 });
    }

    const id = uuidv4();
    const tracking_number = `DM-2026-${String(Date.now()).slice(-6)}`;
    const oLat = origin_lat || 12.9716;
    const oLng = origin_lng || 77.5946;

    await db.execute(
      `INSERT INTO shipments (id, tracking_number, product, quantity, origin, origin_lat, origin_lng, destination, destination_lat, destination_lng, current_lat, current_lng, status, priority, vehicle_id, expected_delivery)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'created',$13,$14,$15)`,
      [id, tracking_number, product, quantity, origin, oLat, oLng, destination, destination_lat || 12.9352, destination_lng || 77.6245, oLat, oLng, priority || 'normal', vehicle_id || null, expected_delivery || null]
    );
    await db.execute(
      `INSERT INTO shipment_history (shipment_id, status, notes) VALUES ($1, 'created', 'Shipment created')`,
      [id]
    );

    const shipment = await db.queryOne('SELECT * FROM shipments WHERE id = $1', [id]);
    return NextResponse.json(shipment, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to create shipment' }, { status: 500 });
  }
}
