export const ORDER_STATUSES = [
  'Pending Confirmation',
  'Availability Confirmed',
  'Awaiting Customer Payment',
  'Payment Received',
  'Processing',
  'Dispatched',
  'Completed',
  'Cancelled',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicle_make: string;
  vehicle_model: string;
  vehicle_year: string;
  address: string;
  suburb: string;
  state: string;
  postcode: string;
  delivery_preference: string;
  preferred_contact_method: string;
  notes: string;
  created_at: string;
}

export interface OrderItemRow {
  id: string;
  order_id: string;
  product_id: string | null;
  product_slug: string;
  brand: string;
  name: string;
  size: string;
  condition: string;
  unit_price: number;
  quantity: number;
  line_total: number;
  availability_confirmed: boolean;
  confirmed_unit_price: number | null;
  created_at: string;
}

export interface OrderRow {
  id: string;
  reference: string;
  customer_id: string | null;
  status: string;
  subtotal: number;
  shipping: number;
  total: number;
  acknowledged: boolean;
  admin_notes: string;
  delivery_charge: number;
  fitting_charge: number;
  created_at: string;
  updated_at: string;
}

export interface OrderWithCustomer extends OrderRow {
  customer: CustomerRow | null;
}

export interface OrderDetail extends OrderWithCustomer {
  items: OrderItemRow[];
  payments: PaymentRow[];
  status_history: StatusHistoryRow[];
}

export interface PaymentRow {
  id: string;
  order_id: string;
  method: string;
  amount: number;
  status: string;
  provider_reference: string;
  payment_method: string;
  payment_reference: string;
  payment_date: string | null;
  deposit_amount: number;
  outstanding_balance: number;
  created_at: string;
  updated_at: string;
}

export interface StatusHistoryRow {
  id: string;
  order_id: string;
  status: string;
  note: string | null;
  created_at: string;
}

export interface ProductInput {
  slug: string;
  name: string;
  brand: string;
  size: string;
  category: string;
  terrain: string;
  condition: string;
  price: number;
  original_price: number | null;
  rating: number;
  reviews: number;
  in_stock: boolean;
  warranty_km: number;
  fuel_efficiency: string;
  wet_grip: string;
  noise_db: number;
  features: string[];
  description: string;
  tread_depth_mm: number;
  load_index: number;
  speed_rating: string;
  tread_remaining: number | null;
  image_url: string | null;
  image_urls: string[];
}
