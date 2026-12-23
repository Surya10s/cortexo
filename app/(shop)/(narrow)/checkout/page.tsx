"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Script from "next/script";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCart } from "@/components/CartProvider";
import { customerSchema, type CustomerInput } from "@/lib/validators";
import { GIFT_NOTE_MAX, formatINR, priceOrder, PREPAID_PCT } from "@/lib/constants";
import PageLoader from "@/components/PageLoader";
import type { Offer } from "@/lib/coupons";
import { ChevronRight } from "lucide-react";
import { expectPurchase, track } from "@/lib/analytics";
import { business } from "@/lib/business";
import { brand, colors } from "@/theme/theme.config";
const STORE_NAME = brand.name; // set NEXT_PUBLIC_STORE_NAME (see theme/theme.config.ts)

type P = { id: string; name: string; price: number; stock: number };
function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      {children}
      {error && <span role="alert" className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}
const PAY_LOGOS = [
  { src: "/payment/gpay.png", alt: "Google Pay" },
  { src: "/payment/PhonePe.png", alt: "PhonePe" },
  { src: "/payment/Paytm.png", alt: "Paytm" },
];
const input =
  "w-full rounded-xl border border-line-strong bg-surface px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary";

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
  return <h2 className="px-1 font-heading text-base font-semibold text-ink">{children}</h2>;
}

function MethodChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-7 min-w-[2.75rem] items-center justify-center rounded-md border border-line-strong bg-surface px-2 text-[11px] font-extrabold italic tracking-tight text-ink">
      {children}
    </span>
  );
}

/** "Payment methods" info box: what the customer can pay with on the next screen. */

function PaymentMethodsBox() {
  return (
    <div className="rounded-3xl border-2 border-primary/30 bg-primary-soft p-4">
      {/* Heading and payment logos */}
      <div className="flex items-start justify-between gap-3">
        <p className="text-[15px] font-semibold leading-6 text-ink">
          UPI, cards and net banking
        </p>

        <div
          className="flex shrink-0 items-center gap-1.5 pt-0.5"
          aria-hidden="true"
        >
          {/* UPI */}
          <span className="flex h-7 items-center rounded border border-line bg-white px-1.5">
            <span className="text-[13px] font-extrabold italic tracking-tight text-[#555]">
              UPI
            </span>
          </span>

          {/* Visa */}
          <span className="flex h-7 items-center rounded bg-[#143FAD] px-2">
            <span className="text-[13px] font-black italic text-white">
              VISA
            </span>
          </span>

          {/* Mastercard */}
          <span className="flex h-7 items-center justify-center rounded border border-line bg-white px-2">
            <span className="flex items-center">
              <span className="h-4 w-4 rounded-full bg-[#EB001B]" />
              <span className="-ml-1.5 h-4 w-4 rounded-full bg-[#F79E1B] opacity-90" />
            </span>
          </span>
        </div>
      </div>

      {/* Description */}
      <p className="mt-4 text-[14px] leading-6 text-ink">
        The secure Razorpay window opens next. Choose how to pay there.
      </p>
    </div>
  );
}


function PayNowButton({
  amount, onClick, disabled, busy,
}: { amount: string; onClick: () => void; disabled?: boolean; busy?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group relative flex min-h-[60px] w-full items-center justify-center rounded-full bg-primary px-6 py-3 text-on-primary transition hover:bg-primary-dark active:translate-y-0.5 active:shadow-none focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-subtle disabled:shadow-none"
    >
      <span className="flex w-full items-center justify-between gap-3">
        {/* Left: label + logos */}
        <span className="flex min-w-0 items-center gap-3">
          <span className="whitespace-nowrap font-heading text-lg font-semibold">
            {busy ? "Opening payment…" : "Pay now"}
          </span>

          {!busy && (
            <span className="flex shrink-0 -space-x-1.5">
              {PAY_LOGOS.map((l) => (
                <span
                  key={l.alt}
                  className="flex h-6 w-6 items-center justify-center overflow-hidden rounded-full border-2 border-primary bg-surface group-disabled:border-subtle"
                >
                  <img
                    src={l.src}
                    alt={l.alt}
                    className="h-4 w-4 object-contain"
                  />
                </span>
              ))}
            </span>
          )}
        </span>

        {/* Right: amount + chevron */}
        <span className="flex shrink-0 items-center gap-1 text-sm font-semibold tabular-nums">
          {amount}
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </span>

      <span className="absolute bottom-1 right-3 text-[9px] leading-none text-white/60">
        Secure UPI checkout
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
  const [serverError, setServerError] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState("");
  const [couponBusy, setCouponBusy] = useState(false);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [confirmFor, setConfirmFor] = useState<{ customer: CustomerInput } | null>(null);
  const [finishing, setFinishing] = useState("");
  const [canPickContact, setCanPickContact] = useState(false);
  const [isGift, setIsGift] = useState(false);
  const [giftNote, setGiftNote] = useState("");
  const [optIn, setOptIn] = useState(false);
  const autoFill = useRef<{ pin?: string; city?: string; state?: string }>({});

  const { register, handleSubmit, reset, getValues, setValue, watch, formState: { errors } } = useForm<CustomerInput>({
    resolver: zodResolver(customerSchema),
    mode: "onBlur",
  });

  useEffect(() => {
    const s = loadSavedCustomer();
    if (s) { reset(s); setSaved(s); setEditing(false); }
    setCanPickContact(typeof navigator !== "undefined" && "contacts" in navigator && "ContactsManager" in window);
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

  // Analytics: one "begin checkout" per visit to this page, once the cart's products have loaded.
  const checkoutTracked = useRef(false);
  useEffect(() => {
    if (checkoutTracked.current || lines.length === 0) return;
    checkoutTracked.current = true;
    track("begin_checkout", { value: subtotal, items: lines.map((i) => ({ id: i.productId, name: products[i.productId].name, price: products[i.productId].price, quantity: i.quantity })) });
  }, [lines, products, subtotal]);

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

  // Public coupons for this cart (re-checked when the cart or the customer's email/phone change).
  useEffect(() => {
    if (!ready || loading || lines.length === 0) { setOffers([]); return; }
    const email = emailW?.trim();
    const phone = phoneW?.trim();
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch("/api/coupon/available", {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal,
        body: JSON.stringify({
          items: lines,
          email: email && /^\S+@\S+\.\S+$/.test(email) ? email : undefined,
          phone: phone && /^[6-9]\d{9}$/.test(phone) ? phone : undefined,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { offers?: Offer[] } | null) => { if (d) setOffers(d.offers ?? []); })
        .catch(() => { });
    }, 350);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [ready, loading, cartKey, emailW, phoneW]);

  // Pincode -> City + State, so the customer types two fewer fields. Never overwrites what they typed themselves.
  const pinW = watch("pincode");
  useEffect(() => {
    const pin = pinW?.trim();
    if (!pin || !/^[1-9]\d{5}$/.test(pin) || autoFill.current.pin === pin) return;
    const ctrl = new AbortController();
    fetch(`/api/pincode/${pin}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { city?: string; state?: string } | null) => {
        if (!d?.city || !d.state) return;
        const cur = getValues();
        if (!cur.city || cur.city === autoFill.current.city) setValue("city", d.city, { shouldValidate: true });
        if (!cur.state || cur.state === autoFill.current.state) setValue("state", d.state, { shouldValidate: true });
        autoFill.current = { pin, city: d.city, state: d.state };
      })
      .catch(() => { });
    return () => ctrl.abort();
  }, [pinW, getValues, setValue]);

  // Android Chrome only: lets the customer fill name, mobile and email from a contact card in one tap.
  async function fillFromContact() {
    try {
      const picked = await (navigator as any).contacts.select(["name", "email", "tel"], { multiple: false });
      const c = picked?.[0];
      if (!c) return;
      const phone = String(c.tel?.[0] ?? "").replace(/\D/g, "").slice(-10);
      if (c.name?.[0]) setValue("customerName", c.name[0], { shouldValidate: true });
      if (c.email?.[0]) setValue("email", c.email[0], { shouldValidate: true });
      if (/^[6-9]\d{9}$/.test(phone)) setValue("phone", phone, { shouldValidate: true });
    } catch { /* cancelled or unsupported: the customer just types */ }
  }

  async function applyCoupon(codeArg?: string) {
    const code = (codeArg ?? couponInput).trim();
    if (!code) return;
    setCouponInput(code);
    setCouponBusy(true); setCouponMsg("");
    try {
      const r = await fetch("/api/coupon/validate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, items, email: getValues("email")?.trim(), phone: getValues("phone")?.trim() }),
      });
      const d = await r.json();
      if (!r.ok) { setCoupon(null); setCouponMsg(d.error || "Could not apply coupon."); }
      else { setCoupon({ code: d.code, discount: d.discount }); setCouponMsg(`Coupon ${d.code} applied.`); }
    } catch { setCouponMsg("Could not apply coupon. Try again."); }
    setCouponBusy(false);
  }

  async function onSubmit(customer: CustomerInput) {
    setServerError("");
    saveCustomer(customer);
    setSaved(customer);
    setPaying(true);
    if (!(await loadRazorpay())) {
      setServerError("Could not load the payment window. Check your connection and try again.");
      setPaying(false);
      return;
    }
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // The server recomputes everything, including the prepaid discount.
        body: JSON.stringify({ customer, items: lines, couponCode: coupon?.code, expectedTotal: payable, gift: isGift ? { note: giftNote } : undefined, marketingOptIn: optIn }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409 || res.status === 400) setCoupon(null); // let the customer re-check the offer
        throw new Error(data.error || "Could not start payment.");
      }

      expectPurchase(data.orderId); // the order page reports the purchase once, after the server confirms payment
      const rzp = new (window as any).Razorpay({
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        order_id: data.razorpayOrderId,
        name: STORE_NAME,
        image: `${window.location.origin}/brand/mark.png`, // square logo in the payment window
        description: `Order ${data.orderId}`,
        prefill: {
          name: customer.customerName,
          email: customer.email,
          contact: customer.phone,
        },
        // Plain white/neutral look: no coloured header, and no top bar on mobile.
        theme: { color: colors.ink, hide_topbar: true },
        modal: { confirm_close: true, ondismiss: () => { setPaying(false); } },
        handler: async (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          setFinishing("Confirming your payment...");
          try {
            const v = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(r),
            });
            if (!v.ok && v.status === 400) {
              // Signature rejected: this is NOT a confirmed payment, keep the cart.
              setServerError("We could not verify that payment. If money was deducted it will be refunded; please try again.");
              setPaying(false); setFinishing("");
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
    }
  }

  // Customers are not OTP-verified, so every payment first shows their address and phone to double-check.
  const pay = () =>
    handleSubmit(
      (c) => { saveCustomer(c); setSaved(c); setConfirmFor({ customer: c }); },
      () => {
        setEditing(true);
        setServerError("Please complete your delivery details above.");
      },
    )();

  const razorpayScript = (
    <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
  );

  if (!ready || loading) return <>{razorpayScript}<PageLoader label="Loading checkout..." /></>;

  const payDisabled = paying || lines.length === 0 || outOfStock;

  return (
    <>
      {razorpayScript}

      <div className="mx-auto max-w-lg bg-surface-alt pb-10">
        {/* Header */}
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/cart" aria-label="Back to cart" className="text-2xl leading-none">&lsaquo;</Link>
            <span className="text-lg font-semibold">{STORE_NAME}</span>
          </div>
          <span className="text-sm text-muted">Secure payment</span>
        </header>
        <p className="bg-primary px-4 py-1.5 text-center text-sm text-white">
          Additional {PREPAID_PCT}% off on prepaid orders.
        </p>

        <div className="space-y-6 px-4 pt-5">
          {/* Order summary */}
          <section className="space-y-2">
            <SectionLabel>Delivery details</SectionLabel>
            <details className="group rounded-2xl border border-line bg-surface">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4">
                <span className="font-semibold">Order Summary</span>
                <span className="flex items-center gap-2 text-right">
                  <span>
                    <span className="block text-xs text-muted">{itemCount} {itemCount === 1 ? "item" : "items"}</span>
                    <span className="block font-semibold">{formatINR(payable)}</span>
                  </span>
                  <span aria-hidden className="transition-transform group-open:rotate-180">&#8964;</span>
                </span>
              </summary>
              <div className="border-t border-line p-4 text-sm">
                <ul className="space-y-2">
                  {lines.map((i) => (
                    <li key={i.productId} className="flex justify-between gap-2">
                      <span>{products[i.productId].name} x {i.quantity}</span>
                      <span>{formatINR(products[i.productId].price * i.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-3 space-y-2 border-t border-line pt-3">
                  <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatINR(subtotal)}</dd></div>
                  {discount > 0 && (
                    <div className="flex justify-between text-success"><dt>Coupon ({coupon?.code})</dt><dd>-{formatINR(discount)}</dd></div>
                  )}
                  <div className="flex justify-between"><dt>Shipping</dt><dd>{shipping === 0 ? "Free" : formatINR(shipping)}</dd></div>
                  {prepaidOff > 0 && (
                    <div className="flex justify-between text-success"><dt>Prepaid discount ({PREPAID_PCT}%)</dt><dd>-{formatINR(prepaidOff)}</dd></div>
                  )}
                  <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatINR(payable)}</dd></div>
                </dl>
              </div>
            </details>

            {/* Address */}
            <div className="space-y-4 rounded-2xl border border-line bg-surface p-4">
              {!editing && saved && (
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 text-sm">
                    <p className="font-semibold">Deliver to {saved.customerName}</p>
                    <p className="mt-1 text-ink-soft">
                      {[saved.addressLine1, saved.addressLine2].filter(Boolean).join(", ")}
                    </p>
                    <p className="text-ink-soft">{saved.city}, {saved.state}, {saved.pincode}</p>
                    <p className="mt-1 truncate text-muted">{saved.email} | +91 {saved.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="shrink-0 rounded-xl border border-primary px-4 py-2 text-sm font-medium hover:bg-surface-alt"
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
                {canPickContact && (
                  <button type="button" onClick={fillFromContact} className="w-full rounded-xl border border-dashed border-primary px-4 py-2.5 text-sm font-medium text-primary hover:bg-primary-soft">
                    Fill name, mobile and email from my contacts
                  </button>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" error={errors.customerName?.message}>
                    <input className={input} autoComplete="name" {...register("customerName")} />
                  </Field>
                  <Field label="Mobile number (10 digits)" error={errors.phone?.message}>
                    <input className={input} inputMode="numeric" autoComplete="tel-national" maxLength={10} {...register("phone")} />
                    <span className="mt-1 block text-xs text-muted">Used by the courier to reach you for delivery.</span>
                  </Field>
                </div>
                <Field label="Email" error={errors.email?.message}>
                  <input type="email" className={input} autoComplete="email" {...register("email")} />
                  <span className="mt-1 block text-xs text-muted">Order confirmation, shipping and delivery updates are emailed here.</span>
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
                  className="min-h-[48px] w-full rounded-full bg-primary px-4 py-3 font-semibold text-on-primary transition hover:bg-primary-dark active:scale-[.98]"
                >
                  Save address
                </button>
              </form>
              <div className="rounded-xl border border-line bg-canvas p-3 text-sm">
                <p className="font-medium">{shipping === 0 ? "Free shipping" : `Shipping ${formatINR(shipping)}`}</p>
                <p className="mt-1 flex items-center gap-2 text-success">
                  Dispatched in {business.dispatchTime}
                  {shipping === 0 && <span className="rounded bg-success px-1.5 text-xs font-medium text-white">Free</span>}
                </p>
              </div>
            </div>
          </section>

          {/* Gift */}
          <section className="space-y-2">
            <SectionLabel>Is this a gift?</SectionLabel>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <label className="flex min-h-[28px] cursor-pointer items-center gap-3 text-sm font-medium">
                <input type="checkbox" checked={isGift} onChange={(e) => setIsGift(e.target.checked)} className="h-5 w-5 shrink-0 accent-primary" />
                Add a gift message, free
              </label>
              {isGift && (
                <div className="mt-3">
                  <label htmlFor="gift-note" className="mb-1 block text-sm font-medium">Your message</label>
                  <textarea id="gift-note" rows={3} maxLength={GIFT_NOTE_MAX} value={giftNote} onChange={(e) => setGiftNote(e.target.value)} className={input} placeholder="Happy birthday, Anu! Love, Maama" aria-describedby="gift-help" />
                  <p id="gift-help" className="mt-1 flex justify-between gap-3 text-xs text-muted"><span>We put it in the parcel on a card.</span><span>{giftNote.length}/{GIFT_NOTE_MAX}</span></p>
                </div>
              )}
            </div>
          </section>

          {/* Offers */}
          <section className="space-y-2">
            <SectionLabel>Offers &amp; rewards</SectionLabel>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <label htmlFor="coupon" className="sr-only">Coupon code</label>
              <div className="flex gap-2">
                <input
                  id="coupon"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyCoupon(); } }}
                  maxLength={40}
                  placeholder="Enter coupon code"
                  className="w-full rounded-full border border-line-strong px-4 py-2.5 text-sm uppercase placeholder:normal-case focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => applyCoupon()}
                  disabled={couponBusy || !couponInput.trim()}
                  className="rounded-full border border-primary px-5 py-2.5 text-sm font-medium hover:bg-surface-alt disabled:opacity-50"
                >
                  {couponBusy ? "Checking..." : "Apply"}
                </button>
              </div>
              {couponMsg && (
                <p role="status" className={`mt-2 text-xs ${coupon ? "text-success" : "text-danger"}`}>{couponMsg}</p>
              )}
              {offers.length > 0 && (
                <ul aria-label="Available coupons" className="mt-4 space-y-2">
                  {offers.map((o, idx) => {
                    const applied = coupon?.code === o.code;
                    const locked = o.state === "locked";
                    return (
                      <li
                        key={o.code}
                        className={`flex items-center justify-between gap-3 rounded-xl border border-dashed p-3 ${locked ? "border-line bg-surface-alt" : "border-primary/40 bg-primary-soft"}`}
                      >
                        <div className="min-w-0">
                          <p className={`font-mono text-sm font-bold tracking-wide ${locked ? "text-muted" : "text-primary"}`}>{o.code}{idx === 0 && o.state === "usable" && <span className="ml-2 rounded bg-success px-1.5 py-0.5 font-sans text-[10px] font-semibold text-white">Best saving</span>}</p>
                          <p className="text-xs text-ink-soft">{o.description ?? o.title}</p>
                          {o.state === "usable" && o.discount ? (
                            <p className="mt-0.5 text-xs font-semibold text-success">You save {formatINR(o.discount)}</p>
                          ) : o.note ? (
                            <p className="mt-0.5 text-xs text-muted">{o.note}</p>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={() => applyCoupon(o.code)}
                          disabled={locked || applied || couponBusy}
                          className="shrink-0 rounded-full border border-primary px-4 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary hover:text-on-primary disabled:cursor-not-allowed disabled:border-line-strong disabled:text-muted disabled:hover:bg-transparent"
                        >
                          {applied ? "Applied" : o.state === "check" ? "Check" : "Apply"}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>

          {/* Payment */}
          <section className="space-y-3">
            <SectionLabel>Payment</SectionLabel>
            <p className="px-1 text-sm text-muted">All transactions are secure and encrypted.</p>
            <PaymentMethodsBox />
            <p className="rounded-xl bg-line p-3 text-sm">
              Get {PREPAID_PCT}% extra discount on prepaid / UPI orders.
            </p>

            <label className="flex cursor-pointer items-start gap-3 px-1 text-sm text-ink-soft">
              <input type="checkbox" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-primary" />
              Email me about new toys and offers. You can stop at any time.
            </label>

            {serverError && (
              <p role="alert" className="rounded-xl bg-danger-soft p-3 text-sm text-danger">{serverError}</p>
            )}

            {outOfStock && (
              <p role="alert" className="rounded-xl bg-warning-soft p-3 text-sm text-amber-800">
                An item in your cart is out of stock. <Link href="/cart" className="underline">Update your cart</Link> to continue.
              </p>
            )}

            <div className="pt-2">
              <PayNowButton
                amount={formatINR(payable)}
                onClick={pay}
                disabled={payDisabled}
                busy={paying}
              />
            </div>

            <p className="pt-1 text-center text-xs text-muted">Final amount is confirmed on our server before payment.</p>
          </section>
        </div>
      </div>
      {confirmFor && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
          <div className="w-full max-w-md rounded-t-3xl bg-surface p-5 shadow-xl sm:rounded-3xl">
            <h2 id="confirm-title" className="text-lg font-semibold">Confirm your delivery details</h2>
            <p className="mt-1 text-sm text-muted">Please check these carefully. We use them to deliver your order and call you if needed.</p>
            <div className="mt-4 space-y-3 rounded-2xl border border-line bg-canvas p-4 text-sm">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted">Deliver to</p>
                <p className="font-semibold">{confirmFor.customer.customerName}</p>
                <p className="text-ink-soft">{[confirmFor.customer.addressLine1, confirmFor.customer.addressLine2].filter(Boolean).join(", ")}</p>
                <p className="text-ink-soft">{confirmFor.customer.city}, {confirmFor.customer.state} - {confirmFor.customer.pincode}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted">Mobile number</p>
                <p className="text-base font-semibold tabular-nums">+91 {confirmFor.customer.phone}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted">Email</p>
                <p className="break-all">{confirmFor.customer.email}</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => { setConfirmFor(null); setEditing(true); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="rounded-xl border border-line-strong px-4 py-3 text-sm font-semibold hover:bg-surface-alt">
                Edit details
              </button>
              <button type="button" onClick={() => { const c = confirmFor; setConfirmFor(null); onSubmit(c.customer); }} className="rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white">
                Confirm &amp; pay {formatINR(payable)}
              </button>
            </div>
          </div>
        </div>
      )}

      {finishing && (
        <div className="fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-surface/95 p-6 text-center" role="status" aria-live="polite">
          <span className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-primary" />
          <p className="text-lg font-semibold">{finishing}</p>
          <p className="text-sm text-muted">Please do not close or refresh this page.</p>
        </div>
      )}
    </>
  );
}