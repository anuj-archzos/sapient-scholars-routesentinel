export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const db = await getDb();
    const body = await req.json() as { status: string };

    const validStatuses = ['pending', 'approved', 'dismissed', 'ordered'];
    if (!body.status || !validStatuses.includes(body.status)) {
      return NextResponse.json({ error: `status must be one of: ${validStatuses.join(', ')}` }, { status: 400 });
    }

    const existing = await db.queryOne(
      `SELECT id FROM restock_recommendations WHERE id = $1`, [id]
    );
    if (!existing) return NextResponse.json({ error: 'Recommendation not found' }, { status: 404 });

    await db.execute(
      `UPDATE restock_recommendations SET status = $1, updated_at = NOW() WHERE id = $2`,
      [body.status, id]
    );

    const updated = await db.queryOne(
      `SELECT r.*, p.name as product_name, p.sku
       FROM restock_recommendations r JOIN inventory_products p ON r.product_id = p.id
       WHERE r.id = $1`,
      [id]
    );
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Failed to update recommendation' }, { status: 500 });
  }
}
