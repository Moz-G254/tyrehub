import { supabase } from '@/supabase';
import type { ProductRow } from '@/db';
import type {
  OrderWithCustomer,
  OrderDetail,
  PaymentRow,
  ProductInput,
} from './types';

function checkSupabase() {
  if (!supabase) throw new Error('Database is not configured.');
  return supabase;
}

// ─── Orders ────────────────────────────────────────────────

export async function fetchAdminOrders(search?: string): Promise<OrderWithCustomer[]> {
  const s = checkSupabase();
  let query = s
    .from('orders')
    .select(
      'id, reference, customer_id, status, subtotal, shipping, total, acknowledged, admin_notes, delivery_charge, fitting_charge, created_at, updated_at, customer:customers(*)'
    )
    .order('created_at', { ascending: false });

  if (search && search.trim()) {
    const term = search.trim();
    query = query.or(`reference.ilike.%${term}%,customer.name.ilike.%${term}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data as unknown as OrderWithCustomer[]) ?? [];
}

export async function fetchAdminOrderById(id: string): Promise<OrderDetail | null> {
  const s = checkSupabase();

  const { data: order, error: orderError } = await s
    .from('orders')
    .select(
      'id, reference, customer_id, status, subtotal, shipping, total, acknowledged, admin_notes, delivery_charge, fitting_charge, created_at, updated_at, customer:customers(*)'
    )
    .eq('id', id)
    .maybeSingle();

  if (orderError) throw orderError;
  if (!order) return null;

  const { data: items, error: itemsError } = await s
    .from('order_items')
    .select('*')
    .eq('order_id', id)
    .order('created_at', { ascending: true });

  if (itemsError) throw itemsError;

  const { data: payments, error: payError } = await s
    .from('payments')
    .select('*')
    .eq('order_id', id)
    .order('created_at', { ascending: true });

  if (payError) throw payError;

  const { data: history, error: histError } = await s
    .from('order_status_history')
    .select('*')
    .eq('order_id', id)
    .order('created_at', { ascending: true });

  if (histError) throw histError;

  return {
    ...(order as unknown as OrderWithCustomer),
    items: (items as OrderDetail['items']) ?? [],
    payments: (payments as PaymentRow[]) ?? [],
    status_history: (history as OrderDetail['status_history']) ?? [],
  };
}

export async function updateOrder(
  id: string,
  patch: Partial<{
    status: string;
    admin_notes: string;
    delivery_charge: number;
    fitting_charge: number;
    subtotal: number;
    shipping: number;
    total: number;
    acknowledged: boolean;
  }>
): Promise<void> {
  const s = checkSupabase();
  const { error } = await s.from('orders').update(patch).eq('id', id);
  if (error) throw error;
}

export async function addStatusHistoryEntry(orderId: string, status: string, note?: string): Promise<void> {
  const s = checkSupabase();
  const { error } = await s.from('order_status_history').insert({
    order_id: orderId,
    status,
    note: note ?? null,
  });
  if (error) throw error;
}

export async function updateOrderItem(
  itemId: string,
  patch: Partial<{ availability_confirmed: boolean; confirmed_unit_price: number | null; quantity: number }>
): Promise<void> {
  const s = checkSupabase();
  const { error } = await s.from('order_items').update(patch).eq('id', itemId);
  if (error) throw error;
}

// ─── Payments ──────────────────────────────────────────────

export async function recordPayment(
  orderId: string,
  payment: {
    method: string;
    amount: number;
    status: string;
    payment_method: string;
    payment_reference: string;
    payment_date: string;
    deposit_amount: number;
    outstanding_balance: number;
  }
): Promise<void> {
  const s = checkSupabase();
  const { error } = await s.from('payments').insert({ order_id: orderId, ...payment });
  if (error) throw error;
}

export async function updatePayment(
  paymentId: string,
  patch: Partial<{
    method: string;
    amount: number;
    status: string;
    payment_method: string;
    payment_reference: string;
    payment_date: string;
    deposit_amount: number;
    outstanding_balance: number;
  }>
): Promise<void> {
  const s = checkSupabase();
  const { error } = await s.from('payments').update(patch).eq('id', paymentId);
  if (error) throw error;
}

// ─── Products ──────────────────────────────────────────────

export async function fetchAdminProducts(): Promise<ProductRow[]> {
  const s = checkSupabase();
  const { data, error } = await s.from('products').select('*').order('brand', { ascending: true });
  if (error) throw error;
  return (data as ProductRow[]) ?? [];
}

export async function fetchAdminProductById(id: string): Promise<ProductRow | null> {
  const s = checkSupabase();
  const { data, error } = await s.from('products').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data as ProductRow | null;
}

export async function createProduct(input: ProductInput): Promise<ProductRow> {
  const s = checkSupabase();
  const { data, error } = await s.from('products').insert(input).select('*').single();
  if (error) throw error;
  return data as ProductRow;
}

export async function updateProduct(id: string, input: Partial<ProductInput>): Promise<void> {
  const s = checkSupabase();
  const { error } = await s.from('products').update(input).eq('id', id);
  if (error) throw error;
}

// ─── Product images (Supabase Storage) ─────────────────────

export async function uploadProductImage(slug: string, file: File, index: number): Promise<string> {
  const s = checkSupabase();
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const path = `${slug}-${index}.${ext}`;
  const { error } = await s.storage.from('product-images').upload(path, file, {
    upsert: true,
    contentType: file.type,
  });
  if (error) throw error;
  const { data: urlData } = s.storage.from('product-images').getPublicUrl(path);
  return urlData.publicUrl;
}

export async function deleteProductImageByUrl(url: string): Promise<void> {
  const s = checkSupabase();
  const path = url.split('/product-images/').pop();
  if (!path) return;
  try {
    await s.storage.from('product-images').remove([decodeURIComponent(path)]);
  } catch {
    // ignore — file may already be gone
  }
}

export async function deleteAllProductImages(slug: string): Promise<void> {
  const s = checkSupabase();
  const { data: list } = await s.storage.from('product-images').list();
  const matches = (list ?? []).filter((f) => f.name.startsWith(`${slug}-`) || f.name.startsWith(`${slug}.`));
  if (matches.length > 0) {
    await s.storage.from('product-images').remove(matches.map((f) => f.name));
  }
}
