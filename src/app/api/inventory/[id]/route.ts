export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import type { InventoryProduct, InventoryMovement } from '@/types/inventory';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = await getDb();

    const product = await db.queryOne<InventoryProduct>(
      `SELECT * FROM inventory_products WHERE id = $1`, [id]
    );
    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

    const movements = await db.query<InventoryMovement>(
      `SELECT * FROM inventory_movements WHERE product_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [id]
    );

    const cutoff = new Date(Date.now() - 30 * 86400000).toISOString();
    const consumed = await db.queryOne<{ total: number }>(
      `SELECT COALESCE(SUM(quantity), 0) ::int AS total FROM inventory_movements
       WHERE product_id = $1 AND movement_type = 'outbound' AND created_at >= $2`,
      [id, cutoff]
    );

    const consumed30d = Number(consumed?.total ?? 0);
    const daily_rate = consumed30d / 30;
    const reorder_point = Math.ceil(daily_rate * product.lead_time_days) + product.safety_stock;

    return NextResponse.json({
      ...product,
      movements,
      daily_consumption_rate: Math.round(daily_rate * 100) / 100,
      consumed_last_30d: consumed30d,
      reorder_point,
      days_until_stockout: daily_rate > 0 ? Math.floor(product.current_stock / daily_rate) : null,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load product' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = await getDb();
    const body = await req.json() as Record<string, unknown>;

    const allowed = ['name','category','unit','min_stock','safety_stock','max_stock',
                     'reorder_quantity','lead_time_days','unit_cost','warehouse_location'];

    // If adjusting stock directly, record a movement
    if (body.stock_adjustment !== undefined) {
      const delta = Number(body.stock_adjustment);
      if (isNaN(delta) || delta === 0) {
        return NextResponse.json({ error: 'stock_adjustment must be a non-zero number' }, { status: 400 });
      }
      const mtype = delta > 0 ? 'inbound' : 'outbound';
      await db.execute(
        `INSERT INTO inventory_movements (product_id, movement_type, quantity, reference_type, notes, performed_by)
         VALUES ($1, $2, $3, 'manual', $4, $5)`,
        [id, mtype, Math.abs(delta), body.notes ?? 'Manual adjustment', body.performed_by ?? 'operator']
      );
      await db.execute(
        `UPDATE inventory_products SET current_stock = current_stock + $1, updated_at = NOW() WHERE id = $2`,
        [delta, id]
      );
    } else {
      const setClauses: string[] = [];
      const vals: unknown[] = [];
      let idx = 1;
      for (const key of allowed) {
        if (body[key] !== undefined) {
          setClauses.push(`${key} = $${idx++}`);
          vals.push(body[key]);
        }
      }
      if (setClauses.length === 0) {
        return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 });
      }
      setClauses.push(`updated_at = NOW()`);
      vals.push(id);
      await db.execute(
        `UPDATE inventory_products SET ${setClauses.join(', ')} WHERE id = $${idx}`,
        vals
      );
    }

    const updated = await db.queryOne<InventoryProduct>(
      `SELECT * FROM inventory_products WHERE id = $1`, [id]
    );
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}
