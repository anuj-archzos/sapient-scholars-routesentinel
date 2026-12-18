export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requirePermission } from '@/lib/apiAuth';
import { loadDeliveries, bookInbound, getDelivery, DATE_RE } from '@/lib/supplierData';
import { todayISO } from '@/lib/supplierScoring';

export async function GET(req: NextRequest) {
  const auth = await requirePermission('view_suppliers');
  if (auth.error) return auth.error;
  try {
    const db = await getDb();
    const supplierId = req.nextUrl.searchParams.get('supplier_id');
    return NextResponse.json(await loadDeliveries(db, supplierId));
  } catch (e) {
    console.error('[suppliers/deliveries GET]', e);
    return NextResponse.json({ error: 'Failed to load deliveries' }, { status: 500 });
  }
}

interface CreateDeliveryBody {
  supplier_id?: string;
  product_id?: string;
  quantity_ordered?: number;
  order_date?: string;
  promised_date?: string;
  // Optional — supply these to record a delivery that has already arrived
  delivered_date?: string;
  quantity_received?: number;
  quantity_rejected?: number;
  notes?: string;
}

const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

/** Create a purchase order (open) or record a completed supplier delivery. */
export async function POST(req: NextRequest) {
  const auth = await requirePermission('record_supplier_delivery');
  if (auth.error) return auth.error;
  try {
    const b = (await req.json()) as CreateDeliveryBody;
    const today = todayISO();
    if (!b.supplier_id || !b.product_id) return NextResponse.json({ error: 'supplier_id and product_id are required' }, { status: 400 });
    const qty = Number(b.quantity_ordered);
    if (!Number.isInteger(qty) || qty <= 0) return NextResponse.json({ error: 'quantity_ordered must be a positive integer' }, { status: 400 });
    const orderDate = b.order_date ?? today;
    if (!DATE_RE.test(orderDate) || orderDate > today) return NextResponse.json({ error: 'order_date must be YYYY-MM-DD and not in the future' }, { status: 400 });

    const db = await getDb();
    const link = await db.queryOne<{ quoted_lead_time_days: number; code: string }>(
      `SELECT sp.quoted_lead_time_days, s.code FROM supplier_products sp JOIN suppliers s ON s.id = sp.supplier_id
       WHERE sp.supplier_id = $1 AND sp.product_id = $2`, [b.supplier_id, b.product_id]
    );
    if (!link) return NextResponse.json({ error: 'This supplier does not supply that product' }, { status: 400 });

    const promised = b.promised_date ?? addDays(orderDate, Number(link.quoted_lead_time_days));
    if (!DATE_RE.test(promised) || promised < orderDate) return NextResponse.json({ error: 'promised_date must be YYYY-MM-DD on/after order_date' }, { status: 400 });

    let status: 'open' | 'delivered' = 'open';
    let received = 0;
    let rejected = 0;
    let deliveredDate: string | null = null;
    if (b.delivered_date) {
      deliveredDate = b.delivered_date;
      if (!DATE_RE.test(deliveredDate) || deliveredDate < orderDate || deliveredDate > today) {
        return NextResponse.json({ error: 'delivered_date must be between order_date and today' }, { status: 400 });
      }
      received = Number(b.quantity_received ?? qty);
      rejected = Number(b.quantity_rejected ?? 0);
      if (!Number.isInteger(received) || received < 0) return NextResponse.json({ error: 'quantity_received must be a non-negative integer' }, { status: 400 });
      if (!Number.isInteger(rejected) || rejected < 0 || rejected > received) return NextResponse.json({ error: 'quantity_rejected must be between 0 and quantity_received' }, { status: 400 });
      status = 'delivered';
    }

    const id = `del_${crypto.randomUUID().slice(0, 12)}`;
    const po = `PO-${today.slice(2, 4)}-${link.code}-R${Date.now().toString(36).toUpperCase().slice(-5)}`;
    await db.execute(
      `INSERT INTO supplier_deliveries (id,po_number,supplier_id,product_id,quantity_ordered,quantity_received,quantity_rejected,order_date,promised_date,delivered_date,status,source,notes,recorded_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'recorded',$12,$13)`,
      [id, po, b.supplier_id, b.product_id, qty, received, rejected, orderDate, promised, deliveredDate, status, b.notes ?? null, auth.user.email]
    );
    if (status === 'delivered') {
      await bookInbound(db, { deliveryId: id, poNumber: po, productId: b.product_id, accepted: received - rejected, rejected, performedBy: auth.user.email });
    }
    return NextResponse.json(await getDelivery(db, id), { status: 201 });
  } catch (e) {
    console.error('[suppliers/deliveries POST]', e);
    return NextResponse.json({ error: 'Failed to record delivery' }, { status: 500 });
  }
}
