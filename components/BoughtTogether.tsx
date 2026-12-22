"use client";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { formatINR } from "@/lib/constants";
import { optimizeImage } from "@/lib/image";
import { CheckIcon } from "./Icons";

type Item = { id: string; slug: string; name: string; price: number; image: string; stock: number };

/** Pick-and-add bundle. No bundle discount is promised: checkout re-prices every line from the database. */
export default function BoughtTogether({ current, others, heading, sub }: { current: Item; others: Item[]; heading: string; sub: string }) {
  const cart = useCart();
  const [picked, setPicked] = useState<Set<string>>(new Set(others.map((o) => o.id)));
  const [done, setDone] = useState(false);
  const all = [current, ...others];
  const chosen = all.filter((i) => i.id === current.id || picked.has(i.id));
  const total = chosen.reduce((s, i) => s + i.price, 0);
  if (!others.length || current.stock <= 0) return null;
  return (
    <section aria-labelledby="fbt" className="rounded-[2rem] bg-butter p-5 sm:p-10">
      <h2 id="fbt" className="section-title">{heading}</h2>
      <p className="mt-2 text-[15px] text-ink-soft">{sub}</p>
      <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {all.map((i, idx) => (
          <li key={i.id} className="flex items-center gap-3 rounded-2xl bg-surface p-3 shadow-soft">
            <input type="checkbox" id={`fbt-${i.id}`} checked={i.id === current.id || picked.has(i.id)} disabled={i.id === current.id}
              onChange={(e) => setPicked((s) => { const n = new Set(s); e.target.checked ? n.add(i.id) : n.delete(i.id); return n; })} className="h-5 w-5 accent-primary" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={optimizeImage(i.image, 120)} alt="" width={56} height={56} loading="lazy" className="h-14 w-14 rounded-xl object-cover" />
            <label htmlFor={`fbt-${i.id}`} className="min-w-0 flex-1 text-sm">
              <span className="block truncate font-semibold text-ink">{idx === 0 ? "This toy: " : ""}{i.name}</span>
              <span className="text-muted">{formatINR(i.price)}</span>
              {idx > 0 && <Link href={`/products/${i.slug}`} className="ml-2 text-xs font-bold text-primary hover:underline">View</Link>}
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">{chosen.length} {chosen.length === 1 ? "item" : "items"}: <b className="text-lg text-ink">{formatINR(total)}</b></p>
        <button type="button" className="btn btn-primary" onClick={() => { chosen.forEach((i) => cart.add(i.id, 1, { name: i.name, price: i.price })); setDone(true); setTimeout(() => setDone(false), 2200); }}>
          {done ? <><CheckIcon className="h-4 w-4" />Added to cart</> : `Add ${chosen.length} to cart`}
        </button>
      </div>
      <span className="sr-only" aria-live="polite">{done ? "Items added to cart" : ""}</span>
    </section>
  );
}
