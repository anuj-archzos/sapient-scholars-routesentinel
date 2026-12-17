export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import type { InventoryProduct, ForecastItem } from '@/types/inventory';

export async function GET() {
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

    const forecast: ForecastItem[] = products.map(p => {
      const consumed30d = consumptionMap[p.id] ?? 0;
      const daily_rate = consumed30d / 30;
      const reorder_point = Math.ceil(daily_rate * p.lead_time_days) + p.safety_stock;
      const days_until_stockout = daily_rate > 0
        ? Math.floor(p.current_stock / daily_rate)
        : null;

      let risk_level: 'critical' | 'warning' | 'ok' = 'ok';
      if (p.current_stock <= p.safety_stock) risk_level = 'critical';
      else if (p.current_stock <= reorder_point) risk_level = 'warning';

      let recommendation = '';
      if (risk_level === 'critical') {
        recommendation = `CRITICAL: Stock (${p.current_stock} ${p.unit}) is at or below safety stock (${p.safety_stock}). Immediate reorder of ${p.reorder_quantity} ${p.unit} required.`;
      } else if (risk_level === 'warning') {
        recommendation = `WARNING: Stock (${p.current_stock} ${p.unit}) has reached reorder point (${reorder_point}). Place order now to arrive before stockout. Lead time: ${p.lead_time_days} days.`;
      } else if (days_until_stockout !== null && days_until_stockout < 60) {
        recommendation = `MONITOR: At current rate (${daily_rate.toFixed(1)} ${p.unit}/day), stock lasts ~${days_until_stockout} days. Reorder point: ${reorder_point} ${p.unit}.`;
      } else {
        recommendation = daily_rate > 0
          ? `Stock healthy. Estimated ${days_until_stockout} days remaining at ${daily_rate.toFixed(1)} ${p.unit}/day.`
          : `No recent consumption recorded. Stock level: ${p.current_stock} ${p.unit}.`;
      }

      const estimated_stockout_date = days_until_stockout !== null
        ? new Date(Date.now() + days_until_stockout * 86400000).toISOString().split('T')[0]
        : null;

      return {
        product_id: p.id,
        product_name: p.name,
        sku: p.sku,
        current_stock: p.current_stock,
        daily_consumption_rate: Math.round(daily_rate * 100) / 100,
        days_until_stockout,
        reorder_point,
        safety_stock: p.safety_stock,
        risk_level,
        recommendation,
        estimated_stockout_date,
      };
    });

    // Sort: critical first, then warning, then ok; within each group by days_until_stockout asc
    forecast.sort((a, b) => {
      const order = { critical: 0, warning: 1, ok: 2 };
      if (order[a.risk_level] !== order[b.risk_level]) return order[a.risk_level] - order[b.risk_level];
      const da = a.days_until_stockout ?? 9999;
      const db2 = b.days_until_stockout ?? 9999;
      return da - db2;
    });

    return NextResponse.json(forecast);
  } catch {
    return NextResponse.json({ error: 'Failed to compute forecast' }, { status: 500 });
  }
}
