export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requirePermission } from '@/lib/apiAuth';
import { bookInbound, getDelivery, DATE_RE } from '@/lib/supplierData';
import { todayISO } from '@/lib/supplierScoring';

interface ReceiveBody {
  action?: 'receive' | 'cancel';
  quantity_received?: number;
  quantity_rejected?: number;
  delivered_date?: string;
  notes?: string;
}

/** Receive (goods-in) or cancel an open purchase order. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requirePermission('record_supplier_delivery');
  if (auth.error) return auth.error;
  try {
    const { id } = await params;
    const b = (await req.json()) as ReceiveBody;
    const db = await getDb();
    const d = await getDelivery(db, id);
    if (!d) return NextResponse.json({ error: 'Delivery not found' }, { status: 404 });
    if (d.status !== 'open') return NextResponse.json({ error: `Purchase order is already ${d.status}` }, { status: 409 });

    if (b.action === 'cancel') {
      await db.execute(`UPDATE supplier_deliveries SET status = 'cancelled', notes = $1 WHERE id = $2`, [b.notes ?? 'Cancelled', id]);
      return NextResponse.json(await getDelivery(db, id));
    }

    const today = todayISO();
    const deliveredDate = b.delivered_date ?? today;
    if (!DATE_RE.test(deliveredDate) || deliveredDate < d.order_date || deliveredDate > today) {
      return NextResponse.json({ error: 'delivered_date must be between order_date and today' }, { status: 400 });
    }
    const received = Number(b.quantity_received ?? d.quantity_ordered);
    const rejected = Number(b.quantity_rejected ?? 0);
    if (!Number.isInteger(received) || received < 0) return NextResponse.json({ error: 'quantity_received must be a non-negative integer' }, { status: 400 });
    if (!Number.isInteger(rejected) || rejected < 0 || rejected > received) return NextResponse.json({ error: 'quantity_rejected must be between 0 and quantity_received' }, { status: 400 });

    // Receiving a seeded open PO through the app is a real recorded event.
    await db.execute(
      `UPDATE supplier_deliveries
       SET status = 'delivered', delivered_date = $1, quantity_received = $2, quantity_rejected = $3,
           notes = $4, recorded_by = $5, source = 'recorded'
       WHERE id = $6`,
      [deliveredDate, received, rejected, b.notes ?? (received < d.quantity_ordered ? 'Partial shipment' : null), auth.user.email, id]
    );
    await bookInbound(db, { deliveryId: id, poNumber: d.po_number, productId: d.product_id, accepted: received - rejected, rejected, performedBy: auth.user.email });
    return NextResponse.json(await getDelivery(db, id));
  } catch (e) {
    console.error('[suppliers/deliveries/:id PATCH]', e);
    return NextResponse.json({ error: 'Failed to update delivery' }, { status: 500 });
  }
}
