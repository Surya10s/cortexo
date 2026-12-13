"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import { MAX_QTY_PER_ITEM } from "@/lib/constants";

export default function AddToCart({
  productId,
  stock,
}: {
  productId: string;
  stock: number;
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
        className="w-full cursor-not-allowed rounded-full bg-line px-6 py-3.5 font-medium text-muted"
      >
        Out of stock
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm font-medium text-ink-soft">
        <span>Qty</span>

        <select
          value={qty}
          onChange={(e) => {
            setQty(Number(e.target.value));
            setAdded(false);
          }}
          className="rounded-full border border-line-strong bg-surface px-4 py-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
        >
          {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>

      <button
        onClick={() => {
          add(productId, qty);
          setAdded(true);
        }}
        className="min-w-[8rem] flex-1 rounded-full border-2 border-primary bg-surface px-6 py-3.5 text-[15px] font-semibold text-primary transition-colors duration-200 hover:bg-primary hover:text-on-primary active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      >
        Add to cart
      </button>

      {/* Buy now: puts this item in the cart and opens checkout so the customer can confirm their address. */}
      <button
        type="button"
        disabled={going}
        onClick={() => {
          setGoing(true);
          buyNow(productId, qty);
          router.push("/checkout");
        }}
        className="flex min-w-[10rem] flex-[1.4] items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-[15px] font-semibold text-on-primary shadow-candy transition-colors duration-200 hover:bg-primary-dark active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-60"
      >
        {going ? "Opening checkout..." : "Buy now"}
      </button>

      {added && (
        <Link
          href="/cart"
          className="w-full text-center text-sm font-semibold text-primary underline underline-offset-4 transition-colors hover:text-primary sm:w-auto"
          role="status"
        >
          Added successfully – View cart
        </Link>
      )}
    </div>
  );
}
