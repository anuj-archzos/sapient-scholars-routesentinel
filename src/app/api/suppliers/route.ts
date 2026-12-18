export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requirePermission } from '@/lib/apiAuth';
import { loadScorecards } from '@/lib/supplierData';
import { WEIGHTS, SHRINK_K, SHRINK_PRIOR } from '@/lib/supplierScoring';

export async function GET() {
  const auth = await requirePermission('view_suppliers');
  if (auth.error) return auth.error;
  try {
    const db = await getDb();
    const scorecards = await loadScorecards(db);
    const seed = scorecards.reduce((s, c) => s + c.metrics.seed_orders, 0);
    const recorded = scorecards.reduce((s, c) => s + c.metrics.recorded_orders, 0);
    return NextResponse.json({
      scorecards,
      provenance: { seed_orders: seed, recorded_orders: recorded },
      methodology: { weights: WEIGHTS, shrink_k: SHRINK_K, shrink_prior: SHRINK_PRIOR },
      generated_at: new Date().toISOString(),
    });
  } catch (e) {
    console.error('[suppliers GET]', e);
    return NextResponse.json({ error: 'Failed to load supplier scorecards' }, { status: 500 });
  }
}

interface CreateSupplierBody {
  name?: string; code?: string; contact_name?: string; contact_email?: string; phone?: string; city?: string;
  categories?: string; payment_terms?: string; contract_lead_time_days?: number; notes?: string;
  products?: { product_id: string; unit_price: number; quoted_lead_time_days: number; is_primary?: boolean }[];
}

export async function POST(req: NextRequest) {
  const auth = await requirePermission('manage_suppliers');
  if (auth.error) return auth.error;
  try {
    const body = (await req.json()) as CreateSupplierBody;
    const name = body.name?.trim();
    const code = body.code?.trim().toUpperCase();
    if (!name || !code) return NextResponse.json({ error: 'name and code are required' }, { status: 400 });
    if (!/^[A-Z0-9]{2,6}$/.test(code)) return NextResponse.json({ error: 'code must be 2–6 letters/digits' }, { status: 400 });
    const lead = Number(body.contract_lead_time_days ?? 7);
    if (!Number.isFinite(lead) || lead < 1 || lead > 120) return NextResponse.json({ error: 'contract_lead_time_days must be 1–120' }, { status: 400 });

    const db = await getDb();
    const dupe = await db.queryOne('SELECT id FROM suppliers WHERE code = $1', [code]);
    if (dupe) return NextResponse.json({ error: `Supplier code ${code} already exists` }, { status: 409 });

    const id = `sup_${crypto.randomUUID().slice(0, 8)}`;
    await db.execute(
      `INSERT INTO suppliers (id,name,code,contact_name,contact_email,phone,city,categories,payment_terms,contract_lead_time_days,notes,is_active,source)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,1,'recorded')`,
      [id, name, code, body.contact_name ?? '', body.contact_email ?? '', body.phone ?? '', body.city ?? '',
       body.categories ?? '', body.payment_terms ?? 'Net 30', lead, body.notes ?? null]
    );
    for (const p of body.products ?? []) {
      const exists = await db.queryOne('SELECT id FROM inventory_products WHERE id = $1', [p.product_id]);
      if (!exists) continue;
      await db.execute(
        'INSERT INTO supplier_products (supplier_id,product_id,unit_price,quoted_lead_time_days,is_primary) VALUES ($1,$2,$3,$4,$5)',
        [id, p.product_id, Number(p.unit_price) || 0, Number(p.quoted_lead_time_days) || lead, p.is_primary ? 1 : 0]
      );
    }
    const created = await db.queryOne('SELECT * FROM suppliers WHERE id = $1', [id]);
    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    console.error('[suppliers POST]', e);
    return NextResponse.json({ error: 'Failed to create supplier' }, { status: 500 });
  }
}
