import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    let query = `
      SELECT s.*, v.name as vehicle_name
      FROM shipments s
      LEFT JOIN vehicles v ON s.vehicle_id = v.id
    `;
    const params: (string | number)[] = [];
    const conditions: string[] = [];

    if (status && status !== 'all') {
      conditions.push('s.status = ?');
      params.push(status);
    }
    if (search) {
      conditions.push('(s.tracking_number LIKE ? OR s.product LIKE ? OR s.origin LIKE ? OR s.destination LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY s.updated_at DESC';

    const shipments = db.prepare(query).all(...params);
    return NextResponse.json(shipments);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch shipments' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = getDb();
    const body = await req.json();
    const { product, quantity, origin, origin_lat, origin_lng, destination, destination_lat, destination_lng, priority, vehicle_id, expected_delivery } = body;

    if (!product || !quantity || !origin || !destination) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const id = uuidv4();
    const tracking_number = `DM-2026-${String(Date.now()).slice(-6)}`;

    db.prepare(`
      INSERT INTO shipments (id, tracking_number, product, quantity, origin, origin_lat, origin_lng, destination, destination_lat, destination_lng, current_lat, current_lng, status, priority, vehicle_id, expected_delivery)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'created', ?, ?, ?)
    `).run(id, tracking_number, product, quantity, origin, origin_lat || 12.9716, origin_lng || 77.5946, destination, destination_lat || 12.9352, destination_lng || 77.6245, origin_lat || 12.9716, origin_lng || 77.5946, priority || 'normal', vehicle_id || null, expected_delivery || null);

    db.prepare(`INSERT INTO shipment_history (shipment_id, status, notes) VALUES (?, 'created', 'Shipment created')`).run(id);

    const shipment = db.prepare('SELECT * FROM shipments WHERE id = ?').get(id);
    return NextResponse.json(shipment, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create shipment' }, { status: 500 });
  }
}
