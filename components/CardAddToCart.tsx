"use client";
import { useState } from "react";
import { useCart } from "./CartProvider";
import { BagIcon, CheckIcon } from "./Icons";

/** The full-width "Add to cart" button at the bottom of a product card. */
export default function CardAddToCart({ productId, name, soldOut }: { productId: string; name: string; soldOut: boolean }) {
  const cart = useCart();
  const [done, setDone] = useState(false);

  if (soldOut) {
    return (
      <button type="button" disabled className="btn mt-4 w-full border-2 border-line-strong text-muted">
        Sold out
      </button>
    );
  }

  return (
    <button type="button" aria-label={`Add to cart: ${name}`}
      onClick={() => { cart.add(productId, 1); setDone(true); window.setTimeout(() => setDone(false), 1600); }}
      className={`btn mt-4 w-full border-2 ${done ? "border-success bg-success text-white" : "border-primary bg-transparent text-primary hover:bg-primary hover:text-on-primary"}`}>
      {done ? <CheckIcon className="h-[18px] w-[18px]" /> : <BagIcon className="h-[18px] w-[18px]" />}
      {done ? "Added" : "Add to cart"}
      <span className="sr-only" aria-live="polite">{done ? `${name} added to cart` : ""}</span>
    </button>
  );
}
