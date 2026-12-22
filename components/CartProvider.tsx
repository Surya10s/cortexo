"use client";
import { track } from "@/lib/analytics";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { MAX_QTY_PER_ITEM } from "@/lib/constants";

/** Optional product facts for analytics (price in paise). Never used for prices the customer pays. */
export type CartInfo = { name?: string; price?: number };
export type CartLine = { productId: string; quantity: number };
type Ctx = {
  items: CartLine[];
  ready: boolean;
  count: number;
  add: (productId: string, quantity?: number, info?: CartInfo) => void;
  /** Sets (not adds to) the quantity of one product, keeping the rest of the cart. Used by "Buy now". */
  buyNow: (productId: string, quantity: number, info?: CartInfo) => void;
  setQty: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};
const KEY = "cart:v1";
const CartCtx = createContext<Ctx | null>(null);
const clamp = (n: number) => Math.max(1, Math.min(MAX_QTY_PER_ITEM, Math.floor(n) || 1));

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (Array.isArray(raw)) {
        setItems(raw.filter((l) => typeof l?.productId === "string").map((l) => ({ productId: l.productId, quantity: clamp(l.quantity) })));
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch {}
  }, [items, ready]);

  const add = useCallback((productId: string, quantity = 1, info?: CartInfo) => {
    track("add_to_cart", { items: [{ id: productId, quantity, name: info?.name, price: info?.price }] });
    setItems((cur) => {
      const found = cur.find((l) => l.productId === productId);
      return found
        ? cur.map((l) => (l.productId === productId ? { ...l, quantity: clamp(l.quantity + quantity) } : l))
        : [...cur, { productId, quantity: clamp(quantity) }];
    });
  }, []);
  const buyNow = useCallback((productId: string, quantity: number, info?: CartInfo) => {
    track("add_to_cart", { items: [{ id: productId, quantity, name: info?.name, price: info?.price }] });
    setItems((cur) =>
      cur.some((l) => l.productId === productId)
        ? cur.map((l) => (l.productId === productId ? { ...l, quantity: clamp(quantity) } : l))
        : [...cur, { productId, quantity: clamp(quantity) }]
    );
  }, []);
  const setQty = useCallback((productId: string, quantity: number) =>
    setItems((cur) => cur.map((l) => (l.productId === productId ? { ...l, quantity: clamp(quantity) } : l))), []);
  const remove = useCallback((productId: string) => setItems((cur) => cur.filter((l) => l.productId !== productId)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({ items, ready, count: items.reduce((s, l) => s + l.quantity, 0), add, buyNow, setQty, remove, clear }),
    [items, ready, add, buyNow, setQty, remove, clear]
  );
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const ctx = useContext(CartCtx);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
