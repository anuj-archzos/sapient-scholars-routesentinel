export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requirePermission } from '@/lib/apiAuth';
import { loadScorecards } from '@/lib/supplierData';
import type { InventoryProduct } from '@/types/inventory';
import type {
  WarehouseStatus, WarehouseZone, ZoneProduct, WarehouseAlert, BestSupplierRec,
} from '@/types/warehouse';

interface SupplierProductRow {
  product_id: string;
  supplier_id: string;
  unit_price: number;
  quoted_lead_time_days: number;
  is_primary: number | boolean;
  name: string;
  code: string;
  city: string;
  is_active: number | boolean;
}

const ZONES: { id: string; name: string; categories: string[] }[] = [
  { id: 'paper', name: 'Paper & Standard Stock', categories: ['paper'] },
  { id: 'specialty', name: 'Specialty & Heavy Stock', categories: ['cardstock', 'specialty', 'premium', 'glossy'] },
  { id: 'packaging', name: 'Packaging & Supplies', categories: ['envelope', 'packaging', 'envelopes'] },
];

function computeRisk(p: InventoryProduct, dailyRate: number): 'critical' | 'warning' | 'ok' {
  if (p.current_stock <= p.safety_stock) return 'critical';
  const reorderPoint = Math.ceil(dailyRate * p.lead_time_days) + p.safety_stock;
  if (p.current_stock <= reorderPoint) return 'warning';
  return 'ok';
}

export async function GET() {
  const auth = await requirePermission('view_inventory');
  if (auth.error) return auth.error;

  try {
    const db = await getDb();
    const cutoff = new Date(Date.now() - 30 * 86400000).toISOString();

    const [products, consumption, supplierProductRows, restockRows] = await Promise.all([
      db.query<InventoryProduct>('SELECT * FROM inventory_products ORDER BY name ASC'),
      db.query<{ product_id: string; total_consumed: number }>(
        `SELECT product_id, COALESCE(SUM(quantity), 0) ::int AS total_consumed
         FROM inventory_movements
         WHERE movement_type = 'outbound' AND created_at >= $1
         GROUP BY product_id`,
        [cutoff],
      ),
      db.query<SupplierProductRow>(
        `SELECT sp.product_id, sp.supplier_id, sp.unit_price, sp.quoted_lead_time_days, sp.is_primary,
                s.name, s.code, s.city, s.is_active
         FROM supplier_products sp
         JOIN suppliers s ON s.id = sp.supplier_id
         WHERE s.is_active = 1
         ORDER BY sp.is_primary DESC, sp.unit_price ASC`,
      ),
      db.query<{ product_id: string }>(`SELECT DISTINCT product_id FROM restock_recommendations WHERE status = 'pending'`),
    ]);

    const consumptionMap: Record<string, number> = {};
    for (const r of consumption) consumptionMap[r.product_id] = Number(r.total_consumed);

    // Best supplier per product (first row per product_id due to ORDER BY is_primary DESC, unit_price ASC)
    const bestSupplierByProduct: Record<string, SupplierProductRow> = {};
    for (const row of supplierProductRows) {
      if (!bestSupplierByProduct[row.product_id]) bestSupplierByProduct[row.product_id] = row;
    }

    // Load scorecards to get tier/score for best suppliers
    const scorecards = await loadScorecards(db);
    const scorecardById = Object.fromEntries(scorecards.map(c => [c.supplier.id, c]));

    const pendingRestockIds = new Set(restockRows.map(r => r.product_id));

    const zoneProducts: ZoneProduct[] = products.map(p => {
      const consumed30d = consumptionMap[p.id] ?? 0;
      const dailyRate = consumed30d / 30;
      const risk_level = computeRisk(p, dailyRate);
      const days_until_stockout = dailyRate > 0 ? Math.floor(p.current_stock / dailyRate) : null;
      const fill_pct = p.max_stock > 0 ? Math.min(1, p.current_stock / p.max_stock) : 0;

      let best_supplier: BestSupplierRec | null = null;
      const supplierRow = bestSupplierByProduct[p.id];
      if (supplierRow) {
        const card = scorecardById[supplierRow.supplier_id];
        const effectiveLead = card?.metrics.avg_lead_time_days ?? Number(supplierRow.quoted_lead_time_days);
        best_supplier = {
          id: supplierRow.supplier_id,
          name: supplierRow.name,
          tier: card?.tier ?? 'N',
          score: card?.score ?? null,
          unit_price: Number(supplierRow.unit_price),
          effective_lead_time_days: Math.round(effectiveLead),
          city: supplierRow.city,
        };
      }

      return {
        id: p.id,
        name: p.name,
        sku: p.sku,
        current_stock: p.current_stock,
        safety_stock: p.safety_stock,
        max_stock: p.max_stock,
        reorder_quantity: p.reorder_quantity,
        daily_rate: Math.round(dailyRate * 100) / 100,
        days_until_stockout,
        risk_level,
        fill_pct: Math.round(fill_pct * 1000) / 1000,
        unit_cost: Number(p.unit_cost),
        best_supplier,
      };
    });

    // Build zones
    const zones: WarehouseZone[] = ZONES.map(zDef => {
      const zProds = zoneProducts.filter(p => {
        const product = products.find(pr => pr.id === p.id);
        const cat = (product?.category ?? '').toLowerCase();
        return zDef.categories.some(c => cat.includes(c));
      });
      const critical_count = zProds.filter(p => p.risk_level === 'critical').length;
      const warning_count = zProds.filter(p => p.risk_level === 'warning').length;
      const status: 'critical' | 'warning' | 'healthy' = critical_count > 0 ? 'critical' : warning_count > 0 ? 'warning' : 'healthy';
      const total_value = zProds.reduce((s, p) => s + p.current_stock * p.unit_cost, 0);
      return {
        id: zDef.id,
        name: zDef.name,
        categories: zDef.categories,
        products: zProds,
        status,
        total_value: Math.round(total_value * 100) / 100,
        critical_count,
        warning_count,
      };
    });

    // Add unzoned products to paper zone as fallback
    const zonedIds = new Set(zones.flatMap(z => z.products.map(p => p.id)));
    const unzoned = zoneProducts.filter(p => !zonedIds.has(p.id));
    if (unzoned.length > 0) {
      const paperZone = zones.find(z => z.id === 'paper');
      if (paperZone) {
        paperZone.products.push(...unzoned);
        for (const p of unzoned) {
          if (p.risk_level === 'critical') paperZone.critical_count++;
          else if (p.risk_level === 'warning') paperZone.warning_count++;
        }
        if (paperZone.critical_count > 0) paperZone.status = 'critical';
        else if (paperZone.warning_count > 0) paperZone.status = 'warning';
        paperZone.total_value += unzoned.reduce((s, p) => s + p.current_stock * p.unit_cost, 0);
      }
    }

    // Generate alerts
    const alerts: WarehouseAlert[] = [];
    for (const p of zoneProducts) {
      if (p.risk_level === 'critical') {
        const supplierText = p.best_supplier ? `Best supplier: ${p.best_supplier.name} (Tier ${p.best_supplier.tier}, ${p.best_supplier.effective_lead_time_days}d lead)` : 'No supplier configured';
        alerts.push({
          id: `crit-${p.id}`,
          severity: 'critical',
          title: `${p.name} — Stock Below Safety Level`,
          body: `Current: ${p.current_stock} units | Safety stock: ${p.safety_stock} | ${supplierText}`,
          action: p.best_supplier
            ? `Order ${p.reorder_quantity} units from ${p.best_supplier.name} immediately`
            : 'Configure a supplier in Procurement',
          product_id: p.id,
          product_name: p.name,
        });
        if (!p.best_supplier) {
          alerts.push({
            id: `nosup-${p.id}`,
            severity: 'info',
            title: `No supplier configured for ${p.name}`,
            body: 'Visit the Procurement section to link a supplier to this SKU.',
            product_id: p.id,
            product_name: p.name,
          });
        }
      } else if (p.risk_level === 'warning') {
        alerts.push({
          id: `warn-${p.id}`,
          severity: 'warning',
          title: `${p.name} — Approaching Reorder Point`,
          body: `Current: ${p.current_stock} units | ${p.days_until_stockout !== null ? `~${p.days_until_stockout} days until stockout` : 'No recent consumption'} | Daily rate: ${p.daily_rate} units/day`,
          action: p.best_supplier ? `Consider ordering from ${p.best_supplier.name}` : undefined,
          product_id: p.id,
          product_name: p.name,
        });
      }
    }

    // Sort alerts: critical first, then warning, then info
    const severityOrder = { critical: 0, warning: 1, info: 2 };
    alerts.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

    const critical_count = zoneProducts.filter(p => p.risk_level === 'critical').length;
    const warning_count = zoneProducts.filter(p => p.risk_level === 'warning').length;
    const ok_count = zoneProducts.filter(p => p.risk_level === 'ok').length;
    const total = zoneProducts.length || 1;
    const health_score = Math.round((ok_count * 100 + warning_count * 50) / total);
    const health_label: WarehouseStatus['health_label'] =
      health_score >= 90 ? 'Excellent' :
      health_score >= 75 ? 'Good' :
      health_score >= 55 ? 'Fair' :
      health_score >= 35 ? 'Poor' : 'Critical';

    const total_stock_value = zoneProducts.reduce((s, p) => s + p.current_stock * p.unit_cost, 0);

    const result: WarehouseStatus = {
      health_score,
      health_label,
      zones,
      alerts,
      critical_count,
      warning_count,
      ok_count,
      total_stock_value: Math.round(total_stock_value * 100) / 100,
      pending_restocks: pendingRestockIds.size,
      generated_at: new Date().toISOString(),
    };

    return NextResponse.json(result);
  } catch (e) {
    console.error('[warehouse/status]', e);
    return NextResponse.json({ error: 'Failed to compute warehouse status' }, { status: 500 });
  }
}
