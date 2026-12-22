"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";

// Mobile-only bar that appears once the main "Add to cart" box scrolls out of view.
export default function StickyBuyBar({ targetId, productId, name, price, priceLabel, inStock }: { targetId: string; productId: string; name: string; price: number; priceLabel: string; inStock: boolean }) {
  const [show, setShow] = useState(false);
  const router = useRouter();
  const { add, buyNow } = useCart();
  const [done, setDone] = useState(false);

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
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 md:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{name}</p>
          <p className="text-base font-bold text-ink">{priceLabel}</p>
        </div>
        {inStock ? (
          <>
            <button type="button" onClick={() => { add(productId, 1, { name, price }); setDone(true); window.setTimeout(() => setDone(false), 1600); }}
              className={`min-h-[48px] rounded-full border-[1.5px] px-4 text-sm font-semibold transition ${done ? "border-success bg-success text-white" : "border-primary text-primary"}`}>
              <span aria-live="polite">{done ? "Added" : "Add to cart"}</span>
            </button>
            <button
              type="button"
              onClick={() => { buyNow(productId, 1, { name, price }); router.push("/checkout"); }}
              className="min-h-[48px] rounded-full bg-primary px-5 text-sm font-semibold text-on-primary transition hover:bg-primary-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Buy now
            </button>
          </>
        ) : (
          <span className="rounded-full bg-line px-6 py-3 text-sm font-semibold text-muted">Sold out</span>
        )}
      </div>
    </div>
  );
}