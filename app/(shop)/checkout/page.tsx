"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Script from "next/script";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCart } from "@/components/CartProvider";
import { customerSchema, type CustomerInput } from "@/lib/validators";
import { formatINR, priceOrder, PREPAID_PCT } from "@/lib/constants";
import type { ReactNode } from "react";
import { ChevronRight, CreditCard, Landmark, Wallet } from "lucide-react";
const UPI_LOGOS = [
  { name: "PhonePe", src: "/payment/phonepe.png" },
  { name: "G Pay", src: "/payment/gpay.png" },
  { name: "Paytm", src: "/payment/paytm.png" },
];


function UpiButton({
  amount,
  badge,
  onClick,
  disabled,
  busy,
}: {
  amount: string;
  badge: string;
  onClick: () => void;
  disabled?: boolean;
  busy?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || busy}
      className="
        group relative flex w-full items-center justify-between
        overflow-hidden rounded-2xl border border-neutral-800
        bg-neutral-950 px-4 py-5 text-left text-white
        transition-all duration-200
        hover:border-neutral-700 hover:bg-neutral-900
        active:scale-[0.99]
        focus-visible:outline-none focus-visible:ring-2
        focus-visible:ring-emerald-500 focus-visible:ring-offset-2
        disabled:cursor-not-allowed disabled:opacity-50
      "
    >
      {/* Discount badge */}
      <span className="absolute right-3 top-0 rounded-b-lg bg-emerald-500 px-3 py-1 text-[11px] font-bold tracking-wide text-white">
        {badge}
      </span>

      {/* Left section */}
      <span className="flex min-w-0 flex-col gap-3">
        <span className="flex items-center gap-3">
          {/* UPI provider logos */}
          <span className="flex items-center -space-x-2">
            {UPI_LOGOS.map((l) => (
              <span
                key={l.name}
                title={l.name}
                className="
                  relative flex h-10 w-10 shrink-0
                  items-center justify-center
                  rounded-xl bg-transparent
                "
              >
                <img
                  src={l.src}
                  alt={l.name}
                  className="h-9 w-9 object-contain"
                />
              </span>
            ))}
          </span>

          <span className="text-lg font-bold tracking-tight">
            {busy ? "Opening payment..." : "Pay via UPI"}
          </span>
        </span>

        <span className="text-xs font-medium text-neutral-400">
          Fast, secure payments with any UPI app
        </span>
      </span>

      {/* Right section */}
      <span className="ml-3 flex shrink-0 flex-col items-end gap-1">
        <span className="text-xl font-bold tracking-tight tabular-nums">
          {amount}
        </span>

        <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 transition-transform group-hover:translate-x-1">
          {busy ? "Please wait" : "Pay now"}
          <ChevronRight className="h-4 w-4" />
        </span>
      </span>
    </button>
  );
}

const STORE_NAME = "Shop"; // change to your store name

type P = { id: string; name: string; price: number; stock: number };
type Method = "upi" | "card" | "netbanking" | "wallet";
type PayButtonProps = {
  label: string;
  amount: string;
  onClick: () => void;
  disabled?: boolean;
  busy?: boolean;
  badge?: string;
  leadingIcon?: ReactNode; // for things like a lucide icon
};
const METHOD_LABEL: Record<Method, string> = {
  upi: "UPI",
  card: "Cards",
  netbanking: "Net Banking",
  wallet: "Wallets",
};

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      {children}
      {error && <span role="alert" className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

const input =
  "w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-stone-900";

const STORAGE_KEY = "checkout:customer";

// Details are kept only in this browser, so a returning customer sees a compact summary.
function loadSavedCustomer(): CustomerInput | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = customerSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
function saveCustomer(c: CustomerInput) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(c)); } catch { /* storage can be blocked in in-app browsers */ }
}

// Loads Razorpay on demand so a tap never fails just because the script was late.
function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) return resolve(true);
    const existing = document.querySelector<HTMLScriptElement>('script[src*="checkout.razorpay.com"]');
    const el = existing ?? document.createElement("script");
    const done = () => resolve(!!(window as any).Razorpay);
    el.addEventListener("load", done, { once: true });
    el.addEventListener("error", () => resolve(false), { once: true });
    if (!existing) {
      el.src = "https://checkout.razorpay.com/v1/checkout.js";
      el.async = true;
      document.body.appendChild(el);
    }
    setTimeout(done, 8000); // stop waiting after 8 seconds
  });
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <h2 className="px-1 text-sm font-medium uppercase tracking-wide text-stone-500">{children}</h2>;
}

function PayButton({
  label, amount, onClick, disabled, busy, badge, leadingIcon,
}: PayButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="relative flex w-full items-center justify-between rounded-2xl bg-black px-4 py-5 text-left text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {badge && (
        <span className="absolute -top-2.5 right-3 rounded bg-emerald-500 px-2.5 py-0.5 text-xs font-semibold text-white">
          {badge}
        </span>
      )}
      <span className="flex items-center gap-3 text-lg font-semibold">
        {leadingIcon}
        {busy ? "Opening payment..." : label}
      </span>
      <span className="flex items-center gap-1 text-lg font-semibold">
        {amount}
        <ChevronRight className="h-5 w-5" />
      </span>
    </button>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, ready, clear, setQty, remove } = useCart();
  const [products, setProducts] = useState<Record<string, P>>({});
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState<CustomerInput | null>(null);
  const [editing, setEditing] = useState(true);
  const [paying, setPaying] = useState(false);
  const [payingMethod, setPayingMethod] = useState<Method | null>(null);
  const [serverError, setServerError] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);

  const { register, handleSubmit, reset, getValues, watch, formState: { errors } } = useForm<CustomerInput>({
    resolver: zodResolver(customerSchema),
    mode: "onBlur",
  });

  useEffect(() => {
    const s = loadSavedCustomer();
    if (s) { reset(s); setSaved(s); setEditing(false); }
  }, [reset]);

  const idsKey = items.map((i) => i.productId).sort().join(",");
  useEffect(() => {
    if (!ready) return;
    if (!idsKey) { setLoading(false); return; }
    fetch("/api/cart/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: idsKey.split(",") }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { products: P[] }) => {
        const map = Object.fromEntries(d.products.map((p) => [p.id, p]));
        setProducts(map);
        // Unavailable items would make the server reject the order, so drop them; clamp quantities to stock.
        items.forEach((i) => {
          const p = map[i.productId];
          if (!p) remove(i.productId);
          else if (p.stock >= 1 && i.quantity > p.stock) setQty(i.productId, p.stock);
        });
      })
      .catch(() => setServerError("Could not load your order summary. Please refresh."))
      .finally(() => setLoading(false));
  }, [ready, idsKey]);

  useEffect(() => {
    if (ready && !loading && items.length === 0 && !paying) router.replace("/cart");
  }, [ready, loading, items.length, paying, router]);

  const lines = items.filter((i) => products[i.productId]);
  const itemCount = lines.reduce((s, i) => s + i.quantity, 0);
  const subtotal = lines.reduce((s, i) => s + products[i.productId].price * i.quantity, 0);
  // Same function the server uses to create the Razorpay order, so what you see is what you pay.
  const { discount, shipping, prepaidDiscount: prepaidOff, total: payable } = priceOrder(subtotal, coupon?.discount ?? 0);
  const outOfStock = lines.some((i) => products[i.productId].stock < 1);

  // A coupon was checked against a specific cart; drop it if the cart changes.
  const cartKey = JSON.stringify(items);
  useEffect(() => { setCoupon(null); setCouponMsg(""); }, [cartKey]);

  // First-order / per-customer coupons were checked for one email+phone; drop the coupon if they change.
  const emailW = watch("email");
  const phoneW = watch("phone");
  useEffect(() => {
    setCoupon((c) => {
      if (c) setCouponMsg("Your details changed. Please apply the coupon again.");
      return null;
    });
  }, [emailW, phoneW]);

  async function applyCoupon() {
    if (!couponInput.trim()) return;
    setCouponBusy(true); setCouponMsg("");
    try {
      const r = await fetch("/api/coupon/validate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, items, email: getValues("email")?.trim(), phone: getValues("phone")?.trim() }),
      });
      const d = await r.json();
      if (!r.ok) { setCoupon(null); setCouponMsg(d.error || "Could not apply coupon."); }
      else { setCoupon({ code: d.code, discount: d.discount }); setCouponMsg(`Coupon ${d.code} applied.`); }
    } catch { setCouponMsg("Could not apply coupon. Try again."); }
    setCouponBusy(false);
  }

  async function onSubmit(customer: CustomerInput, method: Method) {
    setServerError("");
    saveCustomer(customer);
    setSaved(customer);
    setPaying(true);
    setPayingMethod(method);
    if (!(await loadRazorpay())) {
      setServerError("Could not load the payment window. Check your connection and try again.");
      setPaying(false);
      setPayingMethod(null);
      return;
    }
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The server recomputes everything, including the prepaid discount.
        body: JSON.stringify({ customer, items: lines, couponCode: coupon?.code, expectedTotal: payable }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409 || res.status === 400) setCoupon(null); // let the customer re-check the offer
        throw new Error(data.error || "Could not start payment.");
      }

      const rzp = new (window as any).Razorpay({
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        order_id: data.razorpayOrderId,
        name: STORE_NAME,
        description: `Order ${data.orderId}`,
        prefill: {
          name: customer.customerName,
          email: customer.email,
          contact: customer.phone,
          method, // opens straight on the method the customer tapped
        },
        // Show only the chosen method so the popup feels like a continuation of this page.
        config: {
          display: {
            blocks: { chosen: { name: METHOD_LABEL[method], instruments: [{ method }] } },
            sequence: ["block.chosen"],
            preferences: { show_default_blocks: false },
          },
        },
        theme: { color: "#000000" },
        modal: { confirm_close: true, ondismiss: () => { setPaying(false); setPayingMethod(null); } },
        handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            const v = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(r),
            });
            if (!v.ok && v.status === 400) {
              // Signature rejected: this is NOT a confirmed payment, keep the cart.
              setServerError("We could not verify that payment. If money was deducted it will be refunded; please try again.");
              setPaying(false); setPayingMethod(null);
              return;
            }
            if (!v.ok) throw new Error();
            clear();
            router.push(`/order/success?orderId=${data.orderId}&t=${data.accessToken}`);
          } catch {
            // Webhook is the source of truth; the success page shows the real status.
            clear();
            router.push(`/order/success?orderId=${data.orderId}&t=${data.accessToken}`);
          }
        },
      });
      // No redirect on "payment.failed": Razorpay's modal lets the customer retry.
      // If they close it, ondismiss re-enables the buttons; the webhook marks the order FAILED.
      rzp.on("payment.failed", () => setServerError("That payment didn't go through. You can try again in the payment window."));
      rzp.open();
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setPaying(false);
      setPayingMethod(null);
    }
  }

  const pay = (m: Method) =>
    handleSubmit(
      (c) => onSubmit(c, m),
      () => {
        setEditing(true);
        setServerError("Please complete your delivery details above.");
      },
    )();

  const razorpayScript = (
    <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
  );

  if (!ready || loading) return <>{razorpayScript}<p role="status">Loading checkout...</p></>;

  const payDisabled = paying || lines.length === 0 || outOfStock;

  return (
    <>
      {razorpayScript}

      <div className="mx-auto max-w-lg bg-stone-100 pb-10">
        {/* Header */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/cart" aria-label="Back to cart" className="text-2xl leading-none">&lsaquo;</Link>
            <span className="text-lg font-semibold">{STORE_NAME}</span>
          </div>
          <span className="text-sm text-stone-500">100% Secured Payment</span>
        </header>
        <p className="bg-black px-4 py-1.5 text-center text-sm text-white">
          Additional {PREPAID_PCT}% off on prepaid orders.
        </p>

        <div className="space-y-6 px-4 pt-5">
          {/* Order summary */}
          <section className="space-y-2">
            <SectionLabel>Delivery details</SectionLabel>
            <details className="group rounded-2xl border border-stone-200 bg-white">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4">
                <span className="font-semibold">Order Summary</span>
                <span className="flex items-center gap-2 text-right">
                  <span>
                    <span className="block text-xs text-stone-500">{itemCount} {itemCount === 1 ? "item" : "items"}</span>
                    <span className="block font-semibold">{formatINR(payable)}</span>
                  </span>
                  <span aria-hidden className="transition-transform group-open:rotate-180">&#8964;</span>
                </span>
              </summary>
              <div className="border-t border-stone-200 p-4 text-sm">
                <ul className="space-y-2">
                  {lines.map((i) => (
                    <li key={i.productId} className="flex justify-between gap-2">
                      <span>{products[i.productId].name} x {i.quantity}</span>
                      <span>{formatINR(products[i.productId].price * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-3 space-y-2 border-t border-stone-200 pt-3">
                  <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatINR(subtotal)}</dd></div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-700"><dt>Coupon ({coupon?.code})</dt><dd>-{formatINR(discount)}</dd></div>
                  )}
                  <div className="flex justify-between"><dt>Shipping</dt><dd>{shipping === 0 ? "Free" : formatINR(shipping)}</dd></div>
                  {prepaidOff > 0 && (
                    <div className="flex justify-between text-green-700"><dt>Prepaid discount ({PREPAID_PCT}%)</dt><dd>-{formatINR(prepaidOff)}</dd></div>
                  )}
                  <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatINR(payable)}</dd></div>
                </dl>
              </div>
            </details>

            {/* Address */}
            <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4">
              {!editing && saved && (
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 text-sm">
                    <p className="font-semibold">Deliver to {saved.customerName}</p>
                    <p className="mt-1 text-stone-700">
                      {[saved.addressLine1, saved.addressLine2].filter(Boolean).join(", ")}
                    </p>
                    <p className="text-stone-700">{saved.city}, {saved.state}, {saved.pincode}</p>
                    <p className="mt-1 truncate text-stone-500">{saved.email} | +91 {saved.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="shrink-0 rounded-xl border border-stone-900 px-4 py-2 text-sm font-medium hover:bg-stone-100"
                  >
                    Change
                  </button>
                </div>
              )}
              {/* Kept mounted (just hidden) so its values still count when the summary is showing. */}
              <form
                onSubmit={(e) => e.preventDefault()}
                noValidate
                aria-busy={paying}
                className={editing ? "space-y-4" : "hidden"}
              >
                <h3 className="font-semibold">Deliver to</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" error={errors.customerName?.message}>
                    <input className={input} autoComplete="name" {...register("customerName")} />
                  </Field>
                  <Field label="Mobile number (10 digits)" error={errors.phone?.message}>
                    <input className={input} inputMode="numeric" autoComplete="tel-national" maxLength={10} {...register("phone")} />
                    <span className="mt-1 block text-xs text-stone-500">Used by the courier to reach you for delivery.</span>
                  </Field>
                </div>
                <Field label="Email" error={errors.email?.message}>
                  <input type="email" className={input} autoComplete="email" {...register("email")} />
                  <span className="mt-1 block text-xs text-stone-500">Order confirmation, shipping and delivery updates are emailed here.</span>
                </Field>
                <Field label="Address line 1" error={errors.addressLine1?.message}>
                  <input className={input} autoComplete="address-line1" {...register("addressLine1")} />
                </Field>
                <Field label="Address line 2 (optional)" error={errors.addressLine2?.message}>
                  <input className={input} autoComplete="address-line2" {...register("addressLine2")} />
                </Field>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="City" error={errors.city?.message}>
                    <input className={input} autoComplete="address-level2" {...register("city")} />
                  </Field>
                  <Field label="State" error={errors.state?.message}>
                    <input className={input} autoComplete="address-level1" {...register("state")} />
                  </Field>
                  <Field label="Pincode" error={errors.pincode?.message}>
                    <input className={input} inputMode="numeric" autoComplete="postal-code" maxLength={6} {...register("pincode")} />
                  </Field>
                </div>

                <button
                  type="button"
                  onClick={handleSubmit((c) => { saveCustomer(c); setSaved(c); setEditing(false); })}
                  className="w-full rounded-xl bg-black px-4 py-3 font-medium text-white"
                >
                  Save address
                </button>
              </form>
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-sm">
                <p className="font-medium">{shipping === 0 ? "Free shipping" : `Shipping ${formatINR(shipping)}`}</p>
                <p className="mt-1 flex items-center gap-2 text-green-800">
                  Dispatched in 24-48 hours
                  {shipping === 0 && <span className="rounded bg-emerald-500 px-1.5 text-xs font-medium text-white">Free</span>}
                </p>
              </div>
            </div>
          </section>

          {/* Offers */}
          <section className="space-y-2">
            <SectionLabel>Offers &amp; rewards</SectionLabel>
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <label htmlFor="coupon" className="sr-only">Coupon code</label>
              <div className="flex gap-2">
                <input
                  id="coupon"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyCoupon(); } }}
                  maxLength={40}
                  placeholder="Enter coupon code"
                  className="w-full rounded-full border border-stone-300 px-4 py-2.5 text-sm uppercase placeholder:normal-case focus:outline-none focus:ring-2 focus:ring-stone-900"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={couponBusy || !couponInput.trim()}
                  className="rounded-full border border-stone-900 px-5 py-2.5 text-sm font-medium hover:bg-stone-100 disabled:opacity-50"
                >
                  {couponBusy ? "Checking..." : "Apply"}
                </button>
              </div>
              {couponMsg && (
                <p role="status" className={`mt-2 text-xs ${coupon ? "text-green-700" : "text-red-600"}`}>{couponMsg}</p>
              )}
            </div>
          </section>

          {/* Payment */}
          <section className="space-y-3">
            <SectionLabel>Payment options</SectionLabel>
            <p className="rounded-xl bg-stone-200 p-3 text-sm">
              Get {PREPAID_PCT}% extra discount on prepaid / UPI orders. Extra offers may apply on UPI, cards and wallets.
            </p>

            {serverError && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{serverError}</p>
            )}

            {outOfStock && (
              <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                An item in your cart is out of stock. <Link href="/cart" className="underline">Update your cart</Link> to continue.
              </p>
            )}

            <div className="space-y-5 pt-2">
              <UpiButton
                amount={formatINR(payable)}
                badge={`Get ${PREPAID_PCT}% off`}
                onClick={() => pay("upi")}
                disabled={payDisabled}
                busy={payingMethod === "upi"}
              />
              <PayButton
                label="Debit/Credit Cards"
                leadingIcon={<CreditCard className="h-6 w-6" />}
                amount={formatINR(payable)}
                badge={`Get ${PREPAID_PCT}% off`}
                onClick={() => pay("card")}
                disabled={payDisabled}
                busy={payingMethod === "card"}
              />
              <PayButton
                label="Netbanking"
                leadingIcon={<Landmark className="h-6 w-6" />}
                amount={formatINR(payable)}
                badge={`Get ${PREPAID_PCT}% off`}
                onClick={() => pay("netbanking")}
                disabled={payDisabled}
                busy={payingMethod === "netbanking"}
              />
              <PayButton
                label="Wallets"
                leadingIcon={<Wallet className="h-6 w-6" />}
                amount={formatINR(payable)}
                badge={`Get ${PREPAID_PCT}% off`}
                onClick={() => pay("wallet")}
                disabled={payDisabled}
                busy={payingMethod === "wallet"}
              />
            </div>

            <p className="pt-1 text-center text-xs text-stone-500">Final amount is confirmed on our server before payment.</p>
          </section>
        </div>
      </div>
    </>
  );
}