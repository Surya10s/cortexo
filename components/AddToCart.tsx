"use client";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { MAX_QTY_PER_ITEM } from "@/lib/constants";

export default function AddToCart({ productId, stock }: { productId: string; stock: number }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const max = Math.min(stock, MAX_QTY_PER_ITEM);

  if (stock <= 0) return <button disabled className="rounded-md bg-stone-300 px-6 py-3 font-medium text-stone-600">Out of stock</button>;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="text-sm">
        <span className="mr-2">Qty</span>
        <select value={qty} onChange={(e) => setQty(Number(e.target.value))} className="rounded border px-2 py-2">
          {Array.from({ length: max }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      <button onClick={() => { add(productId, qty); setAdded(true); }} className="rounded-md bg-stone-900 px-6 py-3 font-medium text-white hover:bg-stone-700 focus:outline-none focus:ring-2 focus:ring-stone-900 focus:ring-offset-2">
        Add to cart
      </button>
      {added && <Link href="/cart" className="text-sm underline" role="status">Added - view cart</Link>}
    </div>
  );
}
