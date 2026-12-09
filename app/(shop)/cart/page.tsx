"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import CartItem, { CartProduct } from "@/components/CartItem";
import { FREE_SHIPPING_ABOVE_PAISE, PREPAID_PCT, calcShipping, formatINR } from "@/lib/constants";

export default function CartPage() {
  const { items, ready, setQty, remove } = useCart();
  const [products, setProducts] = useState<Record<string, CartProduct>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const idsKey = items.map((i) => i.productId).sort().join(",");
  useEffect(() => {
    if (!ready) return;
    if (!idsKey) { setLoading(false); return; }
    setLoading(true);
    fetch("/api/cart/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: idsKey.split(",") }) })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { products: CartProduct[] }) => {
        const map = Object.fromEntries(d.products.map((p) => [p.id, p]));
        setProducts(map);
        setError("");
        items.filter((i) => !map[i.productId]).forEach((i) => remove(i.productId)); // drop unavailable
        // Never let the cart hold more than is in stock (the dropdown caps at stock, the totals must too).
        items.forEach((i) => { const p = map[i.productId]; if (p && p.stock >= 1 && i.quantity > p.stock) setQty(i.productId, p.stock); });
      })
      .catch(() => setError("Could not load your cart. Please refresh."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, idsKey]);

  if (!ready || loading) return <p role="status">Loading cart...</p>;
  if (error) return <p className="text-red-600" role="alert">{error}</p>;
  if (items.length === 0) return (
    <div className="text-center">
      <p className="text-stone-600">Your cart is empty.</p>
      <Link href="/" className="mt-4 inline-block rounded-md bg-stone-900 px-5 py-2 text-white">Continue shopping</Link>
    </div>
  );

  const lines = items.filter((i) => products[i.productId]);
  const subtotal = lines.reduce((s, i) => s + products[i.productId].price * i.quantity, 0);
  const shipping = calcShipping(subtotal);
  const outOfStock = lines.some((i) => products[i.productId].stock < 1);

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <section className="md:col-span-2">
        <h1 className="mb-2 text-2xl font-semibold">Your cart</h1>
        <ul className="divide-y rounded-lg border bg-white px-4">
          {lines.map((i) => (
            <CartItem key={i.productId} product={products[i.productId]} quantity={i.quantity}
              onQty={(q) => setQty(i.productId, q)} onRemove={() => remove(i.productId)} />
          ))}
        </ul>
      </section>
      <aside className="h-fit rounded-lg border bg-white p-4">
        <h2 className="font-semibold">Summary</h2>
        {shipping > 0 && (
          <p className="mt-3 rounded-md bg-stone-50 p-2 text-xs text-stone-600" role="status">
            Add {formatINR(FREE_SHIPPING_ABOVE_PAISE - subtotal + 100)} more for free shipping.
          </p>
        )}
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatINR(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Shipping</dt><dd>{shipping === 0 ? "Free" : formatINR(shipping)}</dd></div>
          <div className="flex justify-between border-t pt-2 font-semibold"><dt>Total</dt><dd>{formatINR(subtotal + shipping)}</dd></div>
        </dl>
        <p className="mt-2 text-xs text-stone-500">Coupons and the {PREPAID_PCT}% prepaid discount are applied at checkout.</p>
        {outOfStock && <p className="mt-3 text-sm text-red-600">Remove out-of-stock items to continue.</p>}
        <Link href="/checkout" aria-disabled={outOfStock}
          className={`mt-4 block rounded-md px-4 py-2 text-center font-medium text-white ${outOfStock ? "pointer-events-none bg-stone-300" : "bg-stone-900 hover:bg-stone-700"}`}>
          Checkout
        </Link>
      </aside>
    </div>
  );
}
