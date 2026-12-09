"use client";
import { useEffect, useState } from "react";

// Mobile-only bar that appears once the main "Add to cart" box scrolls out of view.
export default function StickyBuyBar({ targetId, name, priceLabel, inStock }: { targetId: string; name: string; priceLabel: string; inStock: boolean }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [targetId]);

  return (
    <div
      aria-hidden={!show}
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-black/10 bg-white/95 px-4 py-3 backdrop-blur transition-transform duration-300 md:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-stone-500">{name}</p>
          <p className="text-sm font-semibold text-stone-900">{priceLabel}</p>
        </div>
        {inStock ? (
          <a href={`#${targetId}`} className="rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2">
            Add to cart
          </a>
        ) : (
          <span className="rounded-full bg-stone-200 px-6 py-3 text-sm font-semibold text-stone-500">Sold out</span>
        )}
      </div>
    </div>
  );
}