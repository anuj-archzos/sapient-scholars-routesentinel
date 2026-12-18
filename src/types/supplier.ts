export type DataSource = 'seed' | 'recorded';
export type DeliveryStatus = 'open' | 'delivered' | 'cancelled';
export type ReliabilityTier = 'A' | 'B' | 'C' | 'D' | 'N';
export type Confidence = 'high' | 'medium' | 'low' | 'none';

export interface Supplier {
  id: string;
  name: string;
  code: string;
  contact_name: string;
  contact_email: string;
  phone: string;
  city: string;
  categories: string;
  payment_terms: string;
  contract_lead_time_days: number;
  notes: string | null;
  is_active: number | boolean;
  source: DataSource;
  created_at: string;
}

export interface SupplierProduct {
  supplier_id: string;
  product_id: string;
  product_name?: string;
  sku?: string;
  unit_price: number;
  quoted_lead_time_days: number;
  is_primary: number | boolean;
}

export interface SupplierDelivery {
  id: string;
  po_number: string;
  supplier_id: string;
  supplier_name?: string;
  product_id: string;
  product_name?: string;
  sku?: string;
  quantity_ordered: number;
  quantity_received: number;
  quantity_rejected: number;
  order_date: string;      // YYYY-MM-DD
  promised_date: string;   // YYYY-MM-DD
  delivered_date: string | null;
  status: DeliveryStatus;
  source: DataSource;
  notes: string | null;
  recorded_by: string;
  created_at: string;
}

export interface SupplierMetrics {
  orders_total: number;
  orders_delivered: number;
  orders_open: number;
  orders_overdue: number;
  on_time_count: number;
  late_count: number;
  on_time_rate: number | null;        // 0..1
  avg_delay_days: number | null;      // mean days late across late deliveries
  avg_lead_time_days: number | null;  // actual order → delivery
  quoted_lead_time_days: number | null;
  lead_time_stddev: number | null;    // stddev of (delivered − promised) in days
  avg_lead_overrun_days: number | null; // mean of (delivered − promised) in days
  units_ordered: number;
  units_received: number;
  units_rejected: number;
  fill_rate: number | null;           // received / ordered (delivered orders)
  quality_rate: number | null;        // 1 - rejected / received
  complete_order_rate: number | null; // orders with received >= ordered
  seed_orders: number;
  recorded_orders: number;
}

export interface ScoreComponent {
  key: 'on_time' | 'fill' | 'quality' | 'consistency';
  label: string;
  weight: number;
  value: number | null; // 0..100
}

export interface MonthlyPoint {
  month: string; // YYYY-MM
  delivered: number;
  on_time_rate: number | null;
  fill_rate: number | null;
}

export interface SupplierScorecard {
  supplier: Supplier;
  metrics: SupplierMetrics;
  components: ScoreComponent[];
  score: number | null;
  tier: ReliabilityTier;
  tier_label: string;
  confidence: Confidence;
  trend: number | null; // score delta: last 90d vs prior
  strengths: string[];
  concerns: string[];
  verdict: string;
  rank?: number;
}

export interface SupplierDetail extends SupplierScorecard {
  products: SupplierProduct[];
  deliveries: SupplierDelivery[];
  history: MonthlyPoint[];
}

export interface ProcurementInsight {
  product_id: string;
  product_name: string;
  sku: string;
  current_stock: number;
  safety_stock: number;
  catalog_lead_time_days: number;
  daily_consumption_rate: number;
  catalog_reorder_point: number;
  recommended_supplier: {
    id: string; name: string; score: number | null; tier: ReliabilityTier;
    effective_lead_time_days: number; unit_price: number;
  } | null;
  alternatives: { id: string; name: string; score: number | null; tier: ReliabilityTier; effective_lead_time_days: number; unit_price: number }[];
  supplier_adjusted_reorder_point: number | null;
  pending_restock: { id: number; recommended_quantity: number; urgency: string } | null;
  advice: string;
}
