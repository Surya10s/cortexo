
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import CartItem, { CartProduct } from "@/components/CartItem";
import {
  FREE_SHIPPING_ABOVE_PAISE,
  PREPAID_PCT,
  calcShipping,
  formatINR,
} from "@/lib/constants";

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
        const map = Object.fromEntries(
          d.products.map((p) => [p.id, p])
        );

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
    return (
      <p className="py-12 text-center text-sm text-muted" role="status">
        Loading your cart...
      </p>
    );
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
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-3xl">
          🛍️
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
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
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

  const shipping = calcShipping(subtotal);
  const outOfStock = lines.some(
    (i) => products[i.productId].stock < 1
  );

  return (
    <div className="grid gap-8 md:grid-cols-3">
      {/* Cart items */}
      <section className="md:col-span-2">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Your selection
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">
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
        <h2 className="text-lg font-semibold text-ink">
          Order summary
        </h2>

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
          </div>
        )}

        {shipping === 0 && (
          <div className="mt-4 rounded-lg bg-primary-soft p-3">
            <p className="text-xs font-medium text-primary">
              🎉 Congratulations! You've unlocked free shipping.
            </p>
          </div>
        )}

        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between text-ink-soft">
            <dt>Subtotal</dt>
            <dd className="font-medium text-ink">
              {formatINR(subtotal)}
            </dd>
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

          <div className="border-t border-line pt-3">
            <div className="flex justify-between text-base font-semibold text-ink">
              <dt>Total</dt>
              <dd>{formatINR(subtotal + shipping)}</dd>
            </div>
          </div>
        </dl>

        <p className="mt-3 text-xs leading-relaxed text-muted">
          Coupons and the {PREPAID_PCT}% prepaid discount are applied at
          checkout.
        </p>

        {outOfStock && (
          <p className="mt-4 rounded-lg bg-danger-soft p-3 text-xs text-danger">
            Remove out-of-stock items to continue.
          </p>
        )}

        <Link
          href="/checkout"
          aria-disabled={outOfStock}
          className={`mt-5 flex w-full items-center justify-center rounded-lg px-4 py-3 text-sm font-semibold text-white shadow-sm transition focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
            outOfStock
              ? "pointer-events-none bg-subtle"
              : "bg-primary hover:bg-primary-dark active:scale-[0.98]"
          }`}
        >
          Proceed to checkout →
        </Link>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted">
          <span>🔒</span>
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
