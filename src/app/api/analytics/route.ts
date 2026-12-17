import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = await getDb();

    const statusBreakdown = await db.query(`
      SELECT status, COUNT(*) ::int AS count
      FROM shipments
      GROUP BY status
      ORDER BY count DESC
    `);

    const priorityBreakdown = await db.query(`
      SELECT priority, COUNT(*) ::int AS count
      FROM shipments
      GROUP BY priority
      ORDER BY count DESC
    `);

    const deliveryRate = await db.queryOne(`
      SELECT
        COUNT(*) ::int AS total,
        SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) ::int AS delivered,
        SUM(CASE WHEN status = 'delayed' THEN 1 ELSE 0 END) ::int AS delayed
      FROM shipments
    `);

    const topRoutes = await db.query(`
      SELECT origin, destination, COUNT(*) ::int AS count
      FROM shipments
      GROUP BY origin, destination
      ORDER BY count DESC
      LIMIT 5
    `);

    return NextResponse.json({
      statusBreakdown: statusBreakdown.rows,
      priorityBreakdown: priorityBreakdown.rows,
      deliveryRate: deliveryRate,
      topRoutes: topRoutes.rows,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load analytics' }, { status: 500 });
  }
}
