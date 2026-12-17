export type ShipmentStatus =
  | 'created' | 'confirmed' | 'packed' | 'dispatched'
  | 'in_transit' | 'out_for_delivery' | 'delivered' | 'delayed' | 'exception';

export type ShipmentPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface Vehicle {
  id: string;
  name: string;
  type: string;
  status: string;
  current_lat: number | null;
  current_lng: number | null;
  created_at: string;
}

export interface Shipment {
  id: string;
  tracking_number: string;
  product: string;
  quantity: number;
  origin: string;
  origin_lat: number;
  origin_lng: number;
  destination: string;
  destination_lat: number;
  destination_lng: number;
  current_lat: number | null;
  current_lng: number | null;
  status: ShipmentStatus;
  priority: ShipmentPriority;
  vehicle_id: string | null;
  vehicle_name?: string;
  expected_delivery: string | null;
  created_at: string;
  updated_at: string;
}

export interface ShipmentHistory {
  id: number;
  shipment_id: string;
  status: ShipmentStatus;
  notes: string | null;
  location: string | null;
  lat: number | null;
  lng: number | null;
  created_at: string;
}

export interface DashboardStats {
  total: number;
  active: number;
  in_transit: number;
  delivered: number;
  delayed: number;
  vehicles_active: number;
}
