export type ZoneStatus = 'healthy' | 'warning' | 'critical';
export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface BestSupplierRec {
  id: string;
  name: string;
  tier: string;
  score: number | null;
  unit_price: number;
  effective_lead_time_days: number;
  city: string;
}

export interface ZoneProduct {
  id: string;
  name: string;
  sku: string;
  current_stock: number;
  safety_stock: number;
  max_stock: number;
  reorder_quantity: number;
  daily_rate: number;
  days_until_stockout: number | null;
  risk_level: 'critical' | 'warning' | 'ok';
  fill_pct: number;
  unit_cost: number;
  best_supplier: BestSupplierRec | null;
}

export interface WarehouseZone {
  id: string;
  name: string;
  categories: string[];
  products: ZoneProduct[];
  status: ZoneStatus;
  total_value: number;
  critical_count: number;
  warning_count: number;
}

export interface WarehouseAlert {
  id: string;
  severity: AlertSeverity;
  title: string;
  body: string;
  action?: string;
  product_id?: string;
  product_name?: string;
}

export interface WarehouseStatus {
  health_score: number;
  health_label: 'Excellent' | 'Good' | 'Fair' | 'Poor' | 'Critical';
  zones: WarehouseZone[];
  alerts: WarehouseAlert[];
  critical_count: number;
  warning_count: number;
  ok_count: number;
  total_stock_value: number;
  pending_restocks: number;
  generated_at: string;
}

export interface RouteStop {
  shipment_id: string;
  tracking_number: string;
  destination: string;
  destination_lat: number;
  destination_lng: number;
  priority: string;
  product: string;
  quantity: number;
  status: string;
  distance_from_prev_km: number;
  cumulative_distance_km: number;
  estimated_arrival_min: number;
}

export interface OptimizedRoute {
  origin_name: string;
  origin_lat: number;
  origin_lng: number;
  stops: RouteStop[];
  total_distance_km: number;
  estimated_total_hours: number;
  original_distance_km: number;
  savings_km: number;
  savings_pct: number;
  algorithm: string;
  disclaimer: string;
}
