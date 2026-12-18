import type { UserRole } from './auth';

export const PERMISSIONS = {
  view_shipments:         ['super_admin','admin','dispatch_manager','inventory_manager','viewer','demo'],
  create_shipment:        ['super_admin','admin','dispatch_manager'],
  update_shipment_status: ['super_admin','admin','dispatch_manager'],
  view_inventory:         ['super_admin','admin','inventory_manager','viewer','demo'],
  adjust_inventory:       ['super_admin','admin','inventory_manager'],
  view_forecast:          ['super_admin','admin','inventory_manager','viewer','demo'],
  approve_restock:        ['super_admin','admin','inventory_manager'],
  view_analytics:         ['super_admin','admin','viewer','demo'],
  view_notifications:     ['super_admin','admin','dispatch_manager','inventory_manager'],
  view_vehicles:          ['super_admin','admin','dispatch_manager','inventory_manager','viewer','demo'],
  // Checkpoint 3 — Supplier Scorecard
  view_suppliers:         ['super_admin','admin','inventory_manager','dispatch_manager','viewer','demo'],
  manage_suppliers:       ['super_admin','admin','inventory_manager'],
  record_supplier_delivery: ['super_admin','admin','inventory_manager'],
  manage_users:           ['super_admin'],
  view_users:             ['super_admin','admin'],
  // Checkpoint 4 — Smart Warehouse & Route Optimizer
  view_warehouse_monitoring: ['super_admin','admin','dispatch_manager','inventory_manager','viewer','demo'],
  run_route_optimization:    ['super_admin','admin','dispatch_manager'],
} as const;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: UserRole, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly string[]).includes(role);
}

export function roleHierarchyLevel(role: UserRole): number {
  const levels: Record<UserRole, number> = {
    demo: 0, viewer: 1, inventory_manager: 2, dispatch_manager: 3, admin: 4, super_admin: 5,
  };
  return levels[role] ?? 0;
}
