"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

export type CartItem = {
  id: string;
  productSlug: string;
  productName: string;
  formatId: string;
  formatLabel: string;
  sizeId: string;
  sizeLabel: string;
  templateId: string;
  templateName: string;
  quantity: number;
  pricePerUnit: number;
  subtotal: number;
  surcharge: number;
  total: number;
  currency: string;
  photosCount: number;
  r2Keys?: string[];
  addedAt: string;
  // Calendar-specific extras
  calendarYear?: number;
  calendarStartMonth?: number;
  calendarTitle?: string;
  weekStart?: 0 | 1;
  specialDatesCount?: number;
  hasCoverPhoto?: boolean;
};

type CartContextValue = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "id" | "addedAt">) => string;
  removeItem: (id: string) => void;
  clearCart: () => void;
  itemCount: number;
  grandTotal: number;
};

const CartCtx = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "lk_cart_v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setHydrated(true);
  }, []);

  // Persist to localStorage whenever items change (after hydration)
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, hydrated]);

  const addItem = useCallback((item: Omit<CartItem, "id" | "addedAt">) => {
    const id = crypto.randomUUID();
    const newItem: CartItem = { ...item, id, addedAt: new Date().toISOString() };
    setItems((prev) => [...prev, newItem]);
    return id;
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const itemCount = items.length;
  const grandTotal = items.reduce((sum, i) => sum + i.total, 0);

  return (
    <CartCtx.Provider value={{ items, addItem, removeItem, clearCart, itemCount, grandTotal }}>
      {children}
    </CartCtx.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartCtx);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
}
