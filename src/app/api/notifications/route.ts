import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export interface Notification {
  id: string;
  type: 'delayed' | 'out_for_delivery' | 'delivered' | 'info';
  message: string;
  shipmentId: string;
  trackingNumber: string;
  timestamp: string;
  read: boolean;
}

export async function GET() {
  try {
    const db = await getDb();

    const delayed = await db.query(`
      SELECT id, tracking_number, customer_name, updated_at
      FROM shipments WHERE status = 'delayed'
      ORDER BY updated_at DESC LIMIT 10
    `);

    const outForDelivery = await db.query(`
      SELECT id, tracking_number, customer_name, updated_at
      FROM shipments WHERE status = 'out_for_delivery'
      ORDER BY updated_at DESC LIMIT 5
    `);

    const recentlyDelivered = await db.query(`
      SELECT id, tracking_number, customer_name, actual_delivery
      FROM shipments
      WHERE status = 'delivered' AND actual_delivery IS NOT NULL
      ORDER BY actual_delivery DESC LIMIT 5
    `);

    type Row = Record<string, unknown>;

    const notifications: Notification[] = [
      ...delayed.rows.map((s: Row) => ({
        id: `delayed-${s.id}`,
        type: 'delayed' as const,
        message: `Shipment ${s.tracking_number} for ${s.customer_name} is delayed`,
        shipmentId: s.id as string,
        trackingNumber: s.tracking_number as string,
        timestamp: s.updated_at as string,
        read: false,
      })),
      ...outForDelivery.rows.map((s: Row) => ({
        id: `ofd-${s.id}`,
        type: 'out_for_delivery' as const,
        message: `${s.tracking_number} is out for delivery to ${s.customer_name}`,
        shipmentId: s.id as string,
        trackingNumber: s.tracking_number as string,
        timestamp: s.updated_at as string,
        read: false,
      })),
      ...recentlyDelivered.rows.map((s: Row) => ({
        id: `delivered-${s.id}`,
        type: 'delivered' as const,
        message: `${s.tracking_number} successfully delivered to ${s.customer_name}`,
        shipmentId: s.id as string,
        trackingNumber: s.tracking_number as string,
        timestamp: (s.actual_delivery ?? s.updated_at) as string,
        read: false,
      })),
    ]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 15);

    return NextResponse.json({
      notifications,
      unreadCount: notifications.filter(n => !n.read).length,
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load notifications' }, { status: 500 });
  }
}
