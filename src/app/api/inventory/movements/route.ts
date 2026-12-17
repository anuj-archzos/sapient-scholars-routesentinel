export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const db = await getDb();
    const body = await req.json() as {
      product_id: string;
      movement_type: string;
      quantity: number;
      reference_type?: string;
      reference_id?: string;
      notes?: string;
      performed_by?: string;
    };

    if (!body.product_id || !body.movement_type || !body.quantity) {
      return NextResponse.json({ error: 'product_id, movement_type and quantity are required' }, { status: 400 });
    }

    const validTypes = ['inbound', 'outbound', 'adjustment', 'return'];
    if (!validTypes.includes(body.movement_type)) {
      return NextResponse.json({ error: `movement_type must be one of: ${validTypes.join(', ')}` }, { status: 400 });
    }

    if (body.quantity <= 0) {
      return NextResponse.json({ error: 'quantity must be positive' }, { status: 400 });
    }

    // Check product exists
    const product = await db.queryOne<{ id: string; current_stock: number }>(
      `SELECT id, current_stock FROM inventory_products WHERE id = $1`,
      [body.product_id]
    );
    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

    await db.execute(
      `INSERT INTO inventory_movements (product_id, movement_type, quantity, reference_type, reference_id, notes, performed_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        body.product_id, body.movement_type, body.quantity,
        body.reference_type ?? null, body.reference_id ?? null,
        body.notes ?? null, body.performed_by ?? 'operator',
      ]
    );

    // Update current_stock: inbound/return add, outbound subtracts, adjustment uses signed qty
    const delta = (body.movement_type === 'outbound') ? -body.quantity : body.quantity;
    await db.execute(
      `UPDATE inventory_products SET current_stock = current_stock + $1, updated_at = NOW() WHERE id = $2`,
      [delta, body.product_id]
    );

    const updated = await db.queryOne<{ current_stock: number }>(
      `SELECT current_stock FROM inventory_products WHERE id = $1`, [body.product_id]
    );

    return NextResponse.json({ success: true, new_stock: updated?.current_stock }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to record movement' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const db = await getDb();
    const movements = await db.query(
      `SELECT m.*, p.name as product_name, p.sku
       FROM inventory_movements m
       JOIN inventory_products p ON m.product_id = p.id
       ORDER BY m.created_at DESC
       LIMIT 100`
    );
    return NextResponse.json(movements);
  } catch {
    return NextResponse.json({ error: 'Failed to load movements' }, { status: 500 });
  }
}
