"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import { MAX_QTY_PER_ITEM } from "@/lib/constants";

const PAY_LOGOS = [
  { src: "/payment/gpay.png", alt: "Google Pay" },
  { src: "/payment/PhonePe.png", alt: "PhonePe" },
  { src: "/payment/Paytm.png", alt: "Paytm" },
];

export default function AddToCart({
  productId,
  stock,
  name,
  price,
}: {
  productId: string;
  stock: number;
  name: string;
  price: number;
}) {
  const router = useRouter();
  const { add, buyNow } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [going, setGoing] = useState(false);

  const max = Math.min(stock, MAX_QTY_PER_ITEM);

  if (stock <= 0) {
    return (
      <button
        disabled
        className="w-full cursor-not-allowed rounded-full bg-surface-alt px-5 py-3.5 font-heading text-base font-semibold text-muted"
      >
        Out of stock
      </button>
    );
  }

  return (
    <div className="flex w-full flex-col gap-2.5">
      {/* Row 1: Qty + Add to cart */}
      <div className="flex items-stretch gap-2.5">
        <label className="flex shrink-0 items-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 text-[15px] font-semibold text-ink">
          <span>Qty</span>
          <select
            value={qty}
            onChange={(e) => {
              setQty(Number(e.target.value));
              setAdded(false);
            }}
            className="bg-transparent py-2.5 text-sm outline-none"
          >
            {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => {
            add(productId, qty, { name, price });
            setAdded(true);
          }}
          className="min-h-[52px] min-w-0 flex-1 rounded-full border-[1.5px] border-primary bg-surface px-5 py-3 text-base font-semibold text-primary transition hover:bg-accent active:scale-[.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          Add to cart
        </button>
      </div>

      {/* Row 2: Buy now bar */}
      <button
        type="button"
        disabled={going}
        onClick={() => {
          setGoing(true);
          buyNow(productId, qty, { name, price });
          router.push("/checkout");
        }}
        className="group relative flex min-h-[58px] w-full items-center justify-center rounded-full bg-primary px-5 py-3 text-on-primary transition hover:bg-primary-dark active:scale-[.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-70"
      >
        <span className="flex items-center justify-center gap-4">
          <span className="whitespace-nowrap text-[17px] font-semibold">
            {going ? "Opening…" : "Buy now"}
          </span>

          <span className="flex shrink-0 -space-x-1.5">
            {PAY_LOGOS.map((l) => (
              <span
                key={l.alt}
                className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full border-2 border-primary bg-surface"
              >
                <img
                  src={l.src}
                  alt={l.alt}
                  className="h-4 w-4 object-contain"
                />
              </span>
            ))}
          </span>

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          >
            <path d="M9 5l7 7-7 7" />
          </svg>
        </span>

        <span className="absolute bottom-1.5 right-6 text-[9px] leading-none text-on-primary/80">
          Secure UPI checkout
        </span>
      </button>

      {added && (
        <Link
          href="/cart"
          role="status"
          className="text-center text-sm font-semibold text-success underline underline-offset-4"
        >
          Added successfully – View cart
        </Link>
      )}
    </div>
  );
}