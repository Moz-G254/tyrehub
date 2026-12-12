import { supabase, isSupabaseConfigured } from '@/supabase';
import type { OrderEnquiry } from '@/orders';

export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  brand: string;
  size: string;
  category: string;
  terrain: string;
  condition: 'New' | 'Used';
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

export async function fetchProducts(): Promise<ProductRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('price', { ascending: true });
  if (error) throw error;
  return (data as ProductRow[]) ?? [];
}

export async function fetchProductBySlug(slug: string): Promise<ProductRow | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw error;
  return data as ProductRow | null;
}

export interface SaveOrderResult {
  success: boolean;
  orderId: string | null;
  error: string | null;
}

export async function saveOrderToSupabase(order: OrderEnquiry): Promise<SaveOrderResult> {
  if (!supabase || !isSupabaseConfigured) {
    return { success: false, orderId: null, error: 'Supabase not configured' };
  }

  try {
    const { data: customer, error: custError } = await supabase
      .from('customers')
      .insert({
        name: order.customer.name,
        email: order.customer.email,
        phone: order.customer.phone,
        vehicle_make: order.vehicle.make,
        vehicle_model: order.vehicle.model,
        vehicle_year: order.vehicle.year,
        address: order.delivery.address,
        suburb: order.delivery.suburb,
        state: order.delivery.state,
        postcode: order.delivery.postcode,
        delivery_preference: order.delivery.preference,
        preferred_contact_method: order.contactMethod,
        notes: order.notes,
      })
      .select('id')
      .single();

    if (custError) throw custError;

    const { data: orderRow, error: orderError } = await supabase
      .from('orders')
      .insert({
        reference: order.reference,
        customer_id: customer.id,
        status: 'request_received',
        subtotal: order.subtotal,
        shipping: order.shipping,
        total: order.total,
        acknowledged: order.acknowledged,
      })
      .select('id')
      .single();

    if (orderError) throw orderError;

    const orderItems = order.items.map((item) => ({
      order_id: orderRow.id,
      product_slug: item.tyreId,
      brand: item.brand,
      name: item.name,
      size: item.size,
      condition: item.condition,
      unit_price: item.unitPrice,
      quantity: item.quantity,
      line_total: item.unitPrice * item.quantity,
    }));

    const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
    if (itemsError) throw itemsError;

    const { error: paymentError } = await supabase.from('payments').insert({
      order_id: orderRow.id,
      method: 'pending',
      amount: order.total,
      status: 'pending',
    });
    if (paymentError) throw paymentError;

    return { success: true, orderId: orderRow.id, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown database error';
    return { success: false, orderId: null, error: message };
  }
}
