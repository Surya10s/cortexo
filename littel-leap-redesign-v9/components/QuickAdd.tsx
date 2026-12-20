"use client";
import { useState } from "react";
import { useCart } from "./CartProvider";
import { BagIcon, CheckIcon } from "./Icons";

/**
 * Add-to-cart on the product photo (see ProductCard). With a mouse it is a full-width pill that appears on hover;
 * on touch screens it is a small round button that is always visible. Renders nothing for sold-out items.
 */
export default function QuickAdd({ productId, name, soldOut, className = "" }: { productId: string; name: string; soldOut: boolean; className?: string }) {
  const cart = useCart();
  const [done, setDone] = useState(false);
  if (soldOut) return null;
  return (
    <button type="button" aria-label={`Add to cart: ${name}`}
      onClick={() => { cart.add(productId, 1); setDone(true); setTimeout(() => setDone(false), 1600); }}
      className={`absolute bottom-3 right-3 z-10 flex h-10 w-10 items-center justify-center gap-2 rounded-full text-xs font-semibold shadow-lg transition duration-300 active:scale-95 focus-visible:opacity-100 [@media(hover:hover)]:left-3 [@media(hover:hover)]:h-auto [@media(hover:hover)]:w-auto [@media(hover:hover)]:py-2.5 ${done ? "bg-success text-white" : "bg-white/95 text-ink backdrop-blur hover:bg-primary hover:text-on-primary"} ${className}`}>
      {done ? <CheckIcon className="h-[18px] w-[18px]" /> : <BagIcon className="h-[18px] w-[18px]" />}
      <span className="hidden [@media(hover:hover)]:inline">{done ? "Added" : "Add to cart"}</span>
      <span className="sr-only" aria-live="polite">{done ? `${name} added to cart` : ""}</span>
    </button>
  );
}
