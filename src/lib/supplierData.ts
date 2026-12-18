import type { getDb } from './db';
import type {
  Supplier, SupplierProduct, SupplierDelivery, SupplierScorecard, SupplierDetail, ProcurementInsight,
} from '@/types/supplier';
import { buildScorecard, monthlyHistory, effectiveLeadTime, todayISO } from './supplierScoring';

type Db = Awaited<ReturnType<typeof getDb>>;

const DELIVERY_SELECT = `
  SELECT d.*, s.name AS supplier_name, p.name AS product_name, p.sku
  FROM supplier_deliveries d
  JOIN suppliers s ON s.id = d.supplier_id
  JOIN inventory_products p ON p.id = d.product_id`;

function normDelivery(d: SupplierDelivery): SupplierDelivery {
  return {
    ...d,
    quantity_ordered: Number(d.quantity_ordered),
    quantity_received: Number(d.quantity_received),
    quantity_rejected: Number(d.quantity_rejected),
  };
}

async function loadAll(db: Db) {
  const [suppliers, products, deliveries] = await Promise.all([
    db.query<Supplier>('SELECT * FROM suppliers ORDER BY name ASC'),
    db.query<SupplierProduct>(
      `SELECT sp.*, p.name AS product_name, p.sku FROM supplier_products sp
       JOIN inventory_products p ON p.id = sp.product_id ORDER BY p.name ASC`
    ),
    db.query<SupplierDelivery>(`${DELIVERY_SELECT} ORDER BY d.order_date DESC, d.po_number DESC`),
  ]);
  return { suppliers, products, deliveries: deliveries.map(normDelivery) };
}

/** Average quoted lead time across a supplier's catalogue (falls back to contract terms). */
function quotedFor(s: Supplier, products: SupplierProduct[]): number {
  const mine = products.filter(p => p.supplier_id === s.id);
  if (!mine.length) return Number(s.contract_lead_time_days);
  return Math.round((mine.reduce((a, p) => a + Number(p.quoted_lead_time_days), 0) / mine.length) * 10) / 10;
}

export async function loadScorecards(db: Db): Promise<SupplierScorecard[]> {
  const { suppliers, products, deliveries } = await loadAll(db);
  const today = todayISO();
  const cards = suppliers.map(s =>
    buildScorecard(s, deliveries.filter(d => d.supplier_id === s.id), quotedFor(s, products), today)
  );
  const ranked = [...cards].filter(c => c.score !== null).sort((a, b) => (b.score as number) - (a.score as number));
  ranked.forEach((c, i) => { c.rank = i + 1; });
  return cards.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
}

export async function loadSupplierDetail(db: Db, id: string): Promise<SupplierDetail | null> {
  const { suppliers, products, deliveries } = await loadAll(db);
  const s = suppliers.find(x => x.id === id);
  if (!s) return null;
  const today = todayISO();
  const mine = deliveries.filter(d => d.supplier_id === id);
  const all = suppliers.map(x => buildScorecard(x, deliveries.filter(d => d.supplier_id === x.id), quotedFor(x, products), today));
  const ranked = all.filter(c => c.score !== null).sort((a, b) => (b.score as number) - (a.score as number));
  const card = buildScorecard(s, mine, quotedFor(s, products), today);
  const idx = ranked.findIndex(c => c.supplier.id === id);
  if (idx >= 0) card.rank = idx + 1;
  return {
    ...card,
    products: products.filter(p => p.supplier_id === id),
    deliveries: mine,
    history: monthlyHistory(mine, 6, today),
  };
}

export async function loadDeliveries(db: Db, supplierId?: string | null): Promise<SupplierDelivery[]> {
  const rows = supplierId
    ? await db.query<SupplierDelivery>(`${DELIVERY_SELECT} WHERE d.supplier_id = $1 ORDER BY d.order_date DESC, d.po_number DESC`, [supplierId])
    : await db.query<SupplierDelivery>(`${DELIVERY_SELECT} ORDER BY d.order_date DESC, d.po_number DESC`);
  return rows.map(normDelivery);
}

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * CP3 ↔ CP2 integration: accepted units from a supplier delivery are booked
 * into inventory as an 'inbound' movement and added to current stock.
 */
export async function bookInbound(db: Db, opts: {
  deliveryId: string; poNumber: string; productId: string; accepted: number; rejected: number; performedBy: string;
}): Promise<void> {
  if (opts.accepted <= 0) return;
  await db.execute(
    `INSERT INTO inventory_movements (product_id, movement_type, quantity, reference_type, reference_id, notes, performed_by)
     VALUES ($1, 'inbound', $2, 'supplier_delivery', $3, $4, $5)`,
    [opts.productId, opts.accepted, opts.deliveryId,
     `Received ${opts.poNumber}${opts.rejected > 0 ? ` (${opts.rejected} rejected at QC)` : ''}`, opts.performedBy]
  );
  await db.execute(
    'UPDATE inventory_products SET current_stock = current_stock + $1, updated_at = NOW() WHERE id = $2',
    [opts.accepted, opts.productId]
  );
}

export async function getDelivery(db: Db, id: string): Promise<SupplierDelivery | null> {
  const row = await db.queryOne<SupplierDelivery>(`${DELIVERY_SELECT} WHERE d.id = $1`, [id]);
  return row ? normDelivery(row) : null;
}

interface ProductRow {
  id: string; name: string; sku: string; current_stock: number; safety_stock: number; lead_time_days: number;
}

export async function loadInsights(db: Db): Promise<ProcurementInsight[]> {
  const { suppliers, products: catalog, deliveries } = await loadAll(db);
  const today = todayISO();
  const cards = new Map(suppliers.map(s => [s.id, buildScorecard(s, deliveries.filter(d => d.supplier_id === s.id), quotedFor(s, catalog), today)]));

  const inv = await db.query<ProductRow>('SELECT id, name, sku, current_stock, safety_stock, lead_time_days FROM inventory_products ORDER BY name ASC');
  const cutoff = new Date(Date.now() - 30 * 86400000).toISOString();
  const consumption = await db.query<{ product_id: string; total: number }>(
    `SELECT product_id, COALESCE(SUM(quantity), 0) AS total FROM inventory_movements
     WHERE movement_type = 'outbound' AND created_at >= $1 GROUP BY product_id`, [cutoff]
  );
  const rate = new Map(consumption.map(c => [c.product_id, Number(c.total) / 30]));
  const pending = await db.query<{ id: number; product_id: string; recommended_quantity: number; urgency: string }>(
    `SELECT id, product_id, recommended_quantity, urgency FROM restock_recommendations WHERE status IN ('pending','approved') ORDER BY id DESC`
  );

  const tierOrder: Record<string, number> = { A: 0, B: 1, C: 2, N: 3, D: 4 };

  return inv.map(p => {
    const daily = rate.get(p.id) ?? 0;
    const stock = Number(p.current_stock);
    const safety = Number(p.safety_stock);
    const catalogLead = Number(p.lead_time_days);
    const catalogROP = Math.ceil(daily * catalogLead) + safety;

    const options = catalog.filter(c => c.product_id === p.id).map(c => {
      const card = cards.get(c.supplier_id)!;
      return {
        id: c.supplier_id,
        name: card.supplier.name,
        score: card.score,
        tier: card.tier,
        effective_lead_time_days: effectiveLeadTime(Number(c.quoted_lead_time_days), card.metrics),
        unit_price: Number(c.unit_price),
        stddev: card.metrics.lead_time_stddev ?? 0,
      };
    }).sort((a, b) =>
      (tierOrder[a.tier] - tierOrder[b.tier]) ||
      ((b.score ?? 0) - (a.score ?? 0)) ||
      (a.effective_lead_time_days - b.effective_lead_time_days) ||
      (a.unit_price - b.unit_price)
    );

    const best = options[0] ?? null;
    const adjustedROP = best ? Math.ceil(daily * (best.effective_lead_time_days + best.stddev)) + safety : null;
    const rec = pending.find(r => r.product_id === p.id) ?? null;

    let advice: string;
    if (!best) advice = 'No supplier on file for this product — onboard a supplier before the next restock.';
    else if (best.tier === 'D') advice = `Only at-risk suppliers available. Order early and source an alternative for ${p.name}.`;
    else if (adjustedROP !== null && stock <= adjustedROP && stock > catalogROP) {
      advice = `Stock is above the catalogue reorder point (${catalogROP}) but below the supplier-adjusted point (${adjustedROP}) — reorder now from ${best.name}; their real lead time is ${best.effective_lead_time_days}d.`;
    } else if (adjustedROP !== null && stock <= adjustedROP) {
      advice = `Reorder from ${best.name} (${best.tier === 'A' ? 'trusted' : 'reliable'}, ~${best.effective_lead_time_days}d lead time).`;
    } else {
      advice = `Healthy for now. Preferred source: ${best.name}.`;
    }

    const { stddev: _s1, ...recommended } = best ?? { stddev: 0 };
    void _s1;
    return {
      product_id: p.id,
      product_name: p.name,
      sku: p.sku,
      current_stock: stock,
      safety_stock: safety,
      catalog_lead_time_days: catalogLead,
      daily_consumption_rate: Math.round(daily * 100) / 100,
      catalog_reorder_point: catalogROP,
      recommended_supplier: best ? (recommended as ProcurementInsight['recommended_supplier']) : null,
      alternatives: options.slice(1).map(({ stddev: _s, ...o }) => { void _s; return o; }),
      supplier_adjusted_reorder_point: adjustedROP,
      pending_restock: rec ? { id: Number(rec.id), recommended_quantity: Number(rec.recommended_quantity), urgency: rec.urgency } : null,
      advice,
    };
  });
}
