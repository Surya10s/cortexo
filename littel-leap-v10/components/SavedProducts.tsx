"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import { useWishlist } from "./WishlistProvider";

type Card = React.ComponentProps<typeof ProductCard>["product"];

async function load(ids: string[]): Promise<Card[]> {
  const r = await fetch("/api/products/cards", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }) });
  if (!r.ok) throw new Error("load failed");
  return (await r.json()).products;
}

export function WishlistGrid() {
  const w = useWishlist();
  const [items, setItems] = useState<Card[] | null>(null);
  const [error, setError] = useState(false);
  const key = w.ids.join(",");
  useEffect(() => {
    if (!w.ready) return;
    if (!w.ids.length) { setItems([]); return; }
    let live = true;
    load(w.ids).then((p) => live && (setItems(p), setError(false))).catch(() => live && setError(true));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w.ready, key]);

  if (error) return <p className="rounded-2xl bg-blush p-6 text-center text-sm text-ink">We couldn&apos;t load your saved toys. Please refresh the page.</p>;
  if (items === null) return <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="skeleton aspect-[4/5]" />)}</div>;
  if (!items.length) {
    return (
      <div className="rounded-4xl bg-butter px-6 py-16 text-center">
        <p className="text-5xl">💛</p>
        <h2 className="mt-3 font-heading text-2xl font-extrabold tracking-[-0.01em]">Nothing saved yet</h2>
        <p className="mx-auto mt-2 max-w-md text-muted">Tap the heart on any toy to keep it here for later. Your list stays on this device.</p>
        <Link href="/shop" className="btn btn-primary mt-6">Explore toys</Link>
      </div>
    );
  }
  return <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">{items.map((p) => <ProductCard key={p.id} product={p} />)}</div>;
}

const RV_KEY = "recent:v1";
export function RecentlyViewed({ currentId }: { currentId: string }) {
  const [items, setItems] = useState<Card[]>([]);
  useEffect(() => {
    let ids: string[] = [];
    try { const raw = JSON.parse(localStorage.getItem(RV_KEY) || "[]"); if (Array.isArray(raw)) ids = raw.filter((x) => typeof x === "string"); } catch {}
    const others = ids.filter((i) => i !== currentId).slice(0, 8);
    try { localStorage.setItem(RV_KEY, JSON.stringify([currentId, ...others].slice(0, 12))); } catch {}
    if (!others.length) return;
    let live = true;
    load(others).then((p) => live && setItems(p)).catch(() => {});
    return () => { live = false; };
  }, [currentId]);
  if (!items.length) return null;
  return (
    <section aria-labelledby="rv" className="mt-16">
      <h2 id="rv" className="section-title">Recently viewed</h2>
      <div className="no-scrollbar -mx-4 mt-6 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {items.map((p) => <div key={p.id} className="w-44 shrink-0 snap-start sm:w-52"><ProductCard product={p} quickAdd={false} /></div>)}
      </div>
    </section>
  );
}
