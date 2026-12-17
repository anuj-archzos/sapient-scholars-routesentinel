export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { can } from '@/lib/permissions';
import type { InventoryProduct, RestockRecommendation } from '@/types/inventory';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    if (!can(session.role, 'view_inventory')) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const db = await getDb();
    const recs = await db.query<RestockRecommendation & { product_name: string; sku: string }>(
      `SELECT r.*, p.name as product_name, p.sku
       FROM restock_recommendations r
       JOIN inventory_products p ON r.product_id = p.id
       ORDER BY
         CASE r.urgency WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END,
         r.created_at DESC`
    );
    return NextResponse.json(recs);
  } catch {
    return NextResponse.json({ error: 'Failed to load recommendations' }, { status: 500 });
  }
}

export async function POST() {
  try {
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

    let generated = 0;
    for (const p of products) {
      const consumed30d = consumptionMap[p.id] ?? 0;
      const daily_rate = consumed30d / 30;
      const reorder_point = Math.ceil(daily_rate * p.lead_time_days) + p.safety_stock;
      const days_until_stockout = daily_rate > 0 ? Math.floor(p.current_stock / daily_rate) : null;

      let risk_level = 'ok';
      if (p.current_stock <= p.safety_stock) risk_level = 'critical';
      else if (p.current_stock <= reorder_point) risk_level = 'warning';

      if (risk_level === 'ok') continue;

      // Skip if already has a pending/approved recommendation
      const existing = await db.queryOne(
        `SELECT id FROM restock_recommendations WHERE product_id = $1 AND status IN ('pending','approved')`,
        [p.id]
      );
      if (existing) continue;

      const urgency = risk_level === 'critical' ? 'critical' : (days_until_stockout !== null && days_until_stockout < 14 ? 'high' : 'medium');
      const recommended_quantity = p.max_stock - p.current_stock;
      const reason = risk_level === 'critical'
        ? `Stock (${p.current_stock}) ≤ safety stock (${p.safety_stock}). Daily consumption: ${daily_rate.toFixed(1)} ${p.unit}/day.`
        : `Stock (${p.current_stock}) ≤ reorder point (${reorder_point}). Lead time ${p.lead_time_days}d. Stockout in ~${days_until_stockout ?? '?'} days.`;

      await db.execute(
        `INSERT INTO restock_recommendations
           (product_id, recommended_quantity, urgency, reason, days_until_stockout, reorder_point, current_stock, daily_consumption_rate)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [p.id, recommended_quantity, urgency, reason, days_until_stockout, reorder_point, p.current_stock, Math.round(daily_rate * 100) / 100]
      );
      generated++;
    }

    return NextResponse.json({ generated, message: `${generated} new recommendation(s) created` });
  } catch {
    return NextResponse.json({ error: 'Failed to generate recommendations' }, { status: 500 });
  }
}
