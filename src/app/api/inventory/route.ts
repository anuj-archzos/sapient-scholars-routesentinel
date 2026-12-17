export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { can } from '@/lib/permissions';
import type { InventoryProduct, InventoryProductWithForecast } from '@/types/inventory';

function computeForecast(product: InventoryProduct, consumed30d: number): InventoryProductWithForecast {
  const daily_consumption_rate = consumed30d / 30;
  const reorder_point = Math.ceil(daily_consumption_rate * product.lead_time_days) + product.safety_stock;
  const days_until_stockout = daily_consumption_rate > 0
    ? Math.floor(product.current_stock / daily_consumption_rate)
    : null;

  let risk_level: 'critical' | 'warning' | 'ok' = 'ok';
  if (product.current_stock <= product.safety_stock) risk_level = 'critical';
  else if (product.current_stock <= reorder_point) risk_level = 'warning';

  return {
    ...product,
    daily_consumption_rate: Math.round(daily_consumption_rate * 100) / 100,
    days_until_stockout,
    reorder_point,
    risk_level,
    needs_restock: risk_level !== 'ok',
  };
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    if (!can(session.role, 'view_inventory')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const db = await getDb();
    const cutoff = new Date(Date.now() - 30 * 86400000).toISOString();

    const products = await db.query<InventoryProduct>(
      `SELECT * FROM inventory_products ORDER BY name ASC`
    );

    const consumption = await db.query<{ product_id: string; total_consumed: number }>(
      `SELECT product_id, COALESCE(SUM(quantity), 0) ::int AS total_consumed
       FROM inventory_movements
       WHERE movement_type = 'outbound' AND created_at >= $1
       GROUP BY product_id`,
      [cutoff]
    );

    const consumptionMap: Record<string, number> = {};
    for (const row of consumption) {
      consumptionMap[row.product_id] = Number(row.total_consumed);
    }

    const result = products.map(p => computeForecast(p, consumptionMap[p.id] ?? 0));
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Failed to load inventory' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = await getDb();
    const body = await req.json() as Partial<InventoryProduct>;

    if (!body.name || !body.sku) {
      return NextResponse.json({ error: 'name and sku are required' }, { status: 400 });
    }

    const id = `prod_${Date.now()}`;
    await db.execute(
      `INSERT INTO inventory_products
         (id, name, sku, category, unit, current_stock, min_stock, safety_stock, max_stock, reorder_quantity, lead_time_days, unit_cost, warehouse_location)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        id, body.name, body.sku,
        body.category ?? 'paper',
        body.unit ?? 'reams',
        body.current_stock ?? 0,
        body.min_stock ?? 50,
        body.safety_stock ?? 100,
        body.max_stock ?? 1000,
        body.reorder_quantity ?? 500,
        body.lead_time_days ?? 7,
        body.unit_cost ?? 0,
        body.warehouse_location ?? 'Main Warehouse',
      ]
    );

    const created = await db.queryOne<InventoryProduct>(
      `SELECT * FROM inventory_products WHERE id = $1`, [id]
    );
    return NextResponse.json(created, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
