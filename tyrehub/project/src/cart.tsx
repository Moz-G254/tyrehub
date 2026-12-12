import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Tyre } from '@/data/tyres';

export interface CartItem {
  tyre: Tyre;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (tyre: Tyre, quantity?: number) => void;
  updateQuantity: (tyreId: string, quantity: number) => void;
  removeItem: (tyreId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = 'tyrehub_australia_cart';

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('athyrehub_cart');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) => item && item.tyre && typeof item.tyre.id === 'string' && typeof item.quantity === 'number'
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable — ignore */
    }
  }, [items]);

  const addItem = (tyre: Tyre, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.tyre.id === tyre.id);
      if (existing) {
        return prev.map((item) =>
          item.tyre.id === tyre.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { tyre, quantity }];
    });
  };

  const updateQuantity = (tyreId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(tyreId);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.tyre.id === tyreId ? { ...item, quantity } : item))
    );
  };

  const removeItem = (tyreId: string) => {
    setItems((prev) => prev.filter((item) => item.tyre.id !== tyreId));
  };

  const clearCart = () => setItems([]);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.tyre.price * item.quantity, 0),
    [items]
  );

  const value: CartContextValue = {
    items,
    itemCount,
    subtotal,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
