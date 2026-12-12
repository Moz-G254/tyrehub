import type { Tyre } from '@/data/tyres';
import { saveOrderToSupabase } from '@/db';
import { isSupabaseConfigured } from '@/supabase';

export interface OrderLine {
  tyreId: string;
  brand: string;
  name: string;
  size: string;
  condition: 'New' | 'Used';
  unitPrice: number;
  quantity: number;
}

export interface OrderEnquiry {
  reference: string;
  createdAt: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  vehicle: {
    make: string;
    model: string;
    year: string;
  };
  delivery: {
    address: string;
    suburb: string;
    state: string;
    postcode: string;
    preference: string;
  };
  notes: string;
  contactMethod: string;
  items: OrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
  acknowledged: boolean;
}

const STORAGE_KEY = 'tyrehub_australia_orders';

export function generateOrderReference(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `THA-${ts}-${rand}`;
}

function saveOrderLocal(order: OrderEnquiry): void {
  try {
    const existing = loadOrders();
    existing.unshift(order);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  } catch {
    /* storage unavailable — ignore */
  }
}

export function loadOrders(): OrderEnquiry[] {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ??
      localStorage.getItem('athyrehub_orders');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((o) => o && typeof o.reference === 'string');
  } catch {
    return [];
  }
}

export interface PersistOrderResult {
  saved: boolean;
  toSupabase: boolean;
  error: string | null;
}

export async function persistOrder(order: OrderEnquiry): Promise<PersistOrderResult> {
  if (isSupabaseConfigured) {
    const result = await saveOrderToSupabase(order);
    if (result.success) {
      return { saved: true, toSupabase: true, error: null };
    }
    saveOrderLocal(order);
    return { saved: true, toSupabase: false, error: result.error };
  }

  saveOrderLocal(order);
  return { saved: true, toSupabase: false, error: null };
}

export function buildOrderLines(items: { tyre: Tyre; quantity: number }[]): OrderLine[] {
  return items.map((item) => ({
    tyreId: item.tyre.id,
    brand: item.tyre.brand,
    name: item.tyre.name,
    size: item.tyre.size,
    condition: item.tyre.condition,
    unitPrice: item.tyre.price,
    quantity: item.quantity,
  }));
}
