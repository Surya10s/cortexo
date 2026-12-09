"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import { PREPAID_PCT } from "@/lib/constants";

// Mobile-only bar that appears once the main "Add to cart" box scrolls out of view.
export default function StickyBuyBar({ targetId, productId, name, priceLabel, inStock }: { targetId: string; productId: string; name: string; priceLabel: string; inStock: boolean }) {
  const [show, setShow] = useState(false);
  const router = useRouter();
  const { buyNow } = useCart();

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
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 backdrop-blur transition-transform duration-300 md:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-muted">{name}</p>
          <p className="text-sm font-semibold text-ink">{priceLabel}</p>
        </div>
        {inStock ? (
          <>
            <a href={`#${targetId}`} className="rounded-full border-2 border-primary px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
              Add to cart
            </a>
            <button
              type="button"
              onClick={() => { buyNow(productId, 1); router.push("/checkout?pay=upi"); }}
              className="rounded-full bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              Buy with UPI · {PREPAID_PCT}% off
            </button>
          </>
        ) : (
          <span className="rounded-full bg-line px-6 py-3 text-sm font-semibold text-muted">Sold out</span>
        )}
      </div>
    </div>
  );
}