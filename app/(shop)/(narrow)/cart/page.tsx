"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import PageLoader from "@/components/PageLoader";
import CartItem, { CartProduct } from "@/components/CartItem";
import {
  FREE_SHIPPING_ABOVE_PAISE,
  PREPAID_PCT,
  formatINR,
  priceOrder,
} from "@/lib/constants";

const PAY_LOGOS = [
  { src: "/payment/gpay.png", alt: "Google Pay" },
  { src: "/payment/PhonePe.png", alt: "PhonePe" },
  { src: "/payment/Paytm.png", alt: "Paytm" },
];

export default function CartPage() {
  const { items, ready, setQty, remove } = useCart();
  const [products, setProducts] = useState<Record<string, CartProduct>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const idsKey = items.map((i) => i.productId).sort().join(",");

  useEffect(() => {
    if (!ready) return;

    if (!idsKey) {
      setLoading(false);
      return;
    }

    setLoading(true);

    fetch("/api/cart/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: idsKey.split(",") }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { products: CartProduct[] }) => {
        const map = Object.fromEntries(d.products.map((p) => [p.id, p]));

        setProducts(map);
        setError("");

        // Remove unavailable products.
        items
          .filter((i) => !map[i.productId])
          .forEach((i) => remove(i.productId));

        // Ensure quantities never exceed available stock.
        items.forEach((i) => {
          const p = map[i.productId];
          if (p && p.stock >= 1 && i.quantity > p.stock) {
            setQty(i.productId, p.stock);
          }
        });
      })
      .catch(() => setError("Could not load your cart. Please refresh."))
      .finally(() => setLoading(false));

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, idsKey]);

  if (!ready || loading) {
    return <PageLoader label="Loading your cart..." />;
  }

  if (error) {
    return (
      <p
        className="rounded-lg border border-danger/30 bg-danger-soft p-4 text-sm text-danger"
        role="alert"
      >
        {error}
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-primary-tint bg-surface px-6 py-16 text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary">
          {/* Bag icon */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
            aria-hidden
          >
            <path d="M6 7h12l-1 13H7L6 7z" />
            <path d="M9 7a3 3 0 0 1 6 0" />
          </svg>
        </div>

        <h2 className="text-xl font-semibold text-ink">
          Your cart is waiting for something special!
        </h2>

        <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
          Discover thoughtfully designed educational toys that make learning
          fun for little minds.
        </p>

        <Link
          href="/"
          className="btn btn-primary mt-6 px-7"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  const lines = items.filter((i) => products[i.productId]);

  const subtotal = lines.reduce(
    (s, i) => s + products[i.productId].price * i.quantity,
    0
  );

  // The same sums as checkout (every payment here is online, so the online-payment saving always applies).
  const { shipping, prepaidDiscount, total } = priceOrder(subtotal);
  const toFree = Math.min(100, Math.round((subtotal / FREE_SHIPPING_ABOVE_PAISE) * 100));
  const outOfStock = lines.some((i) => products[i.productId].stock < 1);

  return (
    <div className="grid gap-8 md:grid-cols-3">
      {/* Cart items */}
      <section className="md:col-span-2">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="eyebrow">
              Your selection
            </p>
            <h1 className="mt-1 font-heading text-3xl font-extrabold tracking-[-0.01em] text-ink">
              Your cart
            </h1>
          </div>

          <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
            {items.length} {items.length === 1 ? "item" : "items"}
          </span>
        </div>

        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface px-4">
          {lines.map((i) => (
            <CartItem
              key={i.productId}
              product={products[i.productId]}
              quantity={i.quantity}
              onQty={(q) => setQty(i.productId, q)}
              onRemove={() => remove(i.productId)}
            />
          ))}
        </ul>
      </section>

      {/* Order summary */}
      <aside className="h-fit rounded-xl border border-line bg-surface p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-ink">Order summary</h2>

        <p className="mt-1 text-xs text-muted">
          A little joy, a lot of learning.
        </p>

        {shipping > 0 && (
          <div
            className="mt-4 rounded-lg border border-primary-tint bg-primary-soft p-3"
            role="status"
          >
            <p className="text-xs leading-relaxed text-ink-soft">
              You're just{" "}
              <span className="font-semibold text-primary">
                {formatINR(FREE_SHIPPING_ABOVE_PAISE - subtotal + 100)}
              </span>{" "}
              away from free shipping!
            </p>
            <span aria-hidden="true" className="mt-2 block h-2 overflow-hidden rounded-full bg-surface"><span className="block h-full rounded-full bg-primary" style={{ width: `${toFree}%` }} /></span>
          </div>
        )}

        {shipping === 0 && (
          <div className="mt-4 rounded-lg bg-primary-soft p-3">
            <p className="text-xs font-medium text-primary">
              Congratulations! You've unlocked free shipping.
            </p>
          </div>
        )}

        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between text-ink-soft">
            <dt>Subtotal</dt>
            <dd className="font-medium text-ink">{formatINR(subtotal)}</dd>
          </div>

          <div className="flex justify-between text-ink-soft">
            <dt>Shipping</dt>
            <dd
              className={
                shipping === 0
                  ? "font-semibold text-primary"
                  : "font-medium text-ink"
              }
            >
              {shipping === 0 ? "Free" : formatINR(shipping)}
            </dd>
          </div>

          {prepaidDiscount > 0 && (
            <div className="flex justify-between text-success">
              <dt>Online payment saving ({PREPAID_PCT}%)</dt>
              <dd className="font-medium">-{formatINR(prepaidDiscount)}</dd>
            </div>
          )}

          <div className="border-t border-line pt-3">
            <div className="flex justify-between text-base font-semibold text-ink">
              <dt>Total</dt>
              <dd>{formatINR(total)}</dd>
            </div>
          </div>
        </dl>

        <p className="mt-3 text-xs leading-relaxed text-muted">
          Have a coupon, or sending a gift? Add it at checkout.
        </p>

        {outOfStock && (
          <p className="mt-4 rounded-lg bg-danger-soft p-3 text-xs text-danger">
            Remove out-of-stock items to continue.
          </p>
        )}

        {/* Checkout bar – same style as Buy now */}
      <Link
  href="/checkout"
  aria-disabled={outOfStock}
  tabIndex={outOfStock ? -1 : undefined}
  className={`group relative mt-5 flex min-h-[52px] w-full items-center justify-center rounded-full px-4 py-3 text-on-primary transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
    outOfStock
      ? "pointer-events-none bg-subtle"
      : "bg-primary hover:bg-primary-dark active:scale-[.98]"
  }`}
>
  <span className="flex items-center justify-center gap-3">
    <span className="whitespace-nowrap font-heading text-base font-semibold">
      Checkout
    </span>

    <span className="flex shrink-0 -space-x-1.5">
      {PAY_LOGOS.map((l) => (
        <span
          key={l.alt}
          className={`flex h-6 w-6 items-center justify-center overflow-hidden rounded-full border bg-white ${
            outOfStock ? "border-subtle" : "border-primary"
          }`}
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
</Link>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted">
          {/* Lock icon */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
            aria-hidden
          >
            <rect x="5" y="11" width="14" height="9" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          <span>Safe and secure checkout</span>
        </div>

        <Link
          href="/"
          className="mt-4 block text-center text-xs font-medium text-primary transition hover:text-primary-dark"
        >
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}