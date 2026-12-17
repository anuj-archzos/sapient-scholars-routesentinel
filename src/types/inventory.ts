export type RiskLevel = 'critical' | 'warning' | 'ok';
export type MovementType = 'inbound' | 'outbound' | 'adjustment' | 'return';
export type RestockStatus = 'pending' | 'approved' | 'dismissed' | 'ordered';
export type RestockUrgency = 'critical' | 'high' | 'medium' | 'low';

export interface InventoryProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  current_stock: number;
  min_stock: number;
  safety_stock: number;
  max_stock: number;
  reorder_quantity: number;
  lead_time_days: number;
  unit_cost: number;
  warehouse_location: string;
  created_at: string;
  updated_at: string;
}

export interface InventoryProductWithForecast extends InventoryProduct {
  daily_consumption_rate: number;
  days_until_stockout: number | null;
  reorder_point: number;
  risk_level: RiskLevel;
  needs_restock: boolean;
}

export interface InventoryMovement {
  id: number;
  product_id: string;
  product_name?: string;
  movement_type: MovementType;
  quantity: number;
  reference_type: string | null;
  reference_id: string | null;
  notes: string | null;
  performed_by: string;
  created_at: string;
}

export interface RestockRecommendation {
  id: number;
  product_id: string;
  product_name?: string;
  sku?: string;
  recommended_quantity: number;
  urgency: RestockUrgency;
  reason: string;
  days_until_stockout: number | null;
  reorder_point: number;
  current_stock: number;
  daily_consumption_rate: number;
  status: RestockStatus;
  created_at: string;
  updated_at: string;
}

export interface ForecastItem {
  product_id: string;
  product_name: string;
  sku: string;
  current_stock: number;
  daily_consumption_rate: number;
  days_until_stockout: number | null;
  reorder_point: number;
  safety_stock: number;
  risk_level: RiskLevel;
  recommendation: string;
  estimated_stockout_date: string | null;
}

export interface InventoryStats {
  total_products: number;
  total_stock_value: number;
  critical_count: number;
  warning_count: number;
  ok_count: number;
  needs_restock_count: number;
}
