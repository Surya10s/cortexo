"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// Guest wishlist ("save for later"), stored in this browser only (the shop has no customer accounts).
const KEY = "wishlist:v1";
const MAX = 60;
type Ctx = { ids: string[]; ready: boolean; has: (id: string) => boolean; toggle: (id: string) => boolean; remove: (id: string) => void };
const WishCtx = createContext<Ctx | null>(null);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (Array.isArray(raw)) setIds(raw.filter((x) => typeof x === "string").slice(0, MAX));
    } catch {}
    setReady(true);
    const sync = (e: StorageEvent) => { if (e.key === KEY) { try { setIds(JSON.parse(e.newValue || "[]")); } catch {} } };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch {}
  }, [ids, ready]);

  const has = useCallback((id: string) => ids.includes(id), [ids]);
  /** Returns true when the product is now saved. */
  const toggle = useCallback((id: string) => {
    const saved = ids.includes(id);
    setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur].slice(0, MAX)));
    return !saved;
  }, [ids]);
  const remove = useCallback((id: string) => setIds((cur) => cur.filter((x) => x !== id)), []);
  const value = useMemo(() => ({ ids, ready, has, toggle, remove }), [ids, ready, has, toggle, remove]);
  return <WishCtx.Provider value={value}>{children}</WishCtx.Provider>;
}

export function useWishlist() {
  const c = useContext(WishCtx);
  if (!c) throw new Error("useWishlist must be used inside WishlistProvider");
  return c;
}
