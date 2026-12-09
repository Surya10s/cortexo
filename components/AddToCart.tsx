"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import { MAX_QTY_PER_ITEM, PREPAID_PCT, UPI_APPS } from "@/lib/constants";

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
        className="w-full cursor-not-allowed rounded-lg bg-line px-6 py-3 font-semibold text-muted"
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
          className="rounded-lg border border-line-strong bg-surface px-3 py-3 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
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
        className="min-w-[8rem] flex-1 rounded-lg border-2 border-primary bg-surface px-6 py-3 font-semibold text-primary transition-all duration-200 hover:bg-primary-soft active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
      >
        Add to cart
      </button>

      {/* Express checkout: puts this item in the cart and jumps straight to UPI payment. */}
      <button
        type="button"
        disabled={going}
        onClick={() => {
          setGoing(true);
          buyNow(productId, qty);
          router.push("/checkout?pay=upi");
        }}
        className="flex min-w-[10rem] flex-[1.4] items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-semibold text-on-primary shadow-sm transition-all duration-200 hover:bg-primary-dark hover:shadow-md active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-60"
      >
        <span className="flex -space-x-1.5" aria-hidden="true">
          {UPI_APPS.map((a) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={a.id} src={a.logo} alt="" className="h-6 w-6 rounded-full bg-surface object-contain p-0.5" onError={(e) => { e.currentTarget.style.display = "none"; }} />
          ))}
        </span>
        {going ? "Opening checkout..." : "Buy Now"}
        {/* <span className="rounded bg-surface/20 px-1.5 py-0.5 text-[11px] font-bold">{PREPAID_PCT}% off</span> */}
      </button>

      {added && (
        <Link
          href="/cart"
          className="w-full text-center text-sm font-semibold text-primary underline underline-offset-4 transition-colors hover:text-primary-dark sm:w-auto"
          role="status"
        >
          Added successfully – View cart
        </Link>
      )}
    </div>
  );
}
