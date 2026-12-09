"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Script from "next/script";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCart } from "@/components/CartProvider";
import { customerSchema, type CustomerInput } from "@/lib/validators";
import { formatINR, priceOrder, PREPAID_PCT, UPI_APPS, BUY_NOW_AUTO_PAY, type UpiAppId } from "@/lib/constants";
import type { Offer } from "@/lib/coupons";
import type { ReactNode } from "react";
import { ChevronRight, CreditCard, Landmark, Wallet } from "lucide-react";
import { brand, themeColor } from "@/theme/theme.config";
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
        overflow-hidden rounded-2xl border border-white/15
        bg-ink px-4 py-5 text-left text-white
        transition-all duration-200
        hover:border-white/15 hover:bg-ink/90
        active:scale-[0.99]
        focus-visible:outline-none focus-visible:ring-2
        focus-visible:ring-success focus-visible:ring-offset-2
        disabled:cursor-not-allowed disabled:opacity-50
      "
    >
      {/* Discount badge */}
      <span className="absolute right-3 top-0 rounded-b-lg bg-success px-3 py-1 text-[11px] font-bold tracking-wide text-white">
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
            {busy ? "Opening payment..." : "Other UPI options"}
          </span>
        </span>

        <span className="text-xs font-medium text-subtle">
          Any other UPI app, UPI ID or QR code
        </span>
      </span>

      {/* Right section */}
      <span className="ml-3 flex shrink-0 flex-col items-end gap-1">
        <span className="text-xl font-bold tracking-tight tabular-nums">
          {amount}
        </span>

        <span className="flex items-center gap-1 text-xs font-semibold text-white/90 transition-transform group-hover:translate-x-1">
          {busy ? "Please wait" : "Pay now"}
          <ChevronRight className="h-4 w-4" />
        </span>
      </span>
    </button>
  );
}

const STORE_NAME = brand.name; // set NEXT_PUBLIC_STORE_NAME (see theme/theme.config.ts)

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
      {error && <span role="alert" className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}

const input =
  "w-full rounded-xl border border-line-strong bg-surface px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary";

const STORAGE_KEY = "checkout:customer";
const UPI_APP_KEY = "checkout:upiApp";
function loadLastUpiApp(): UpiAppId | null {
  try {
    const v = localStorage.getItem(UPI_APP_KEY);
    return UPI_APPS.some((a) => a.id === v) ? (v as UpiAppId) : null;
  } catch { return null; }
}
function saveLastUpiApp(id: UpiAppId) {
  try { localStorage.setItem(UPI_APP_KEY, id); } catch { /* blocked storage is fine */ }
}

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
  return <h2 className="px-1 text-sm font-medium uppercase tracking-wide text-muted">{children}</h2>;
}

function PayButton({
  label, amount, onClick, disabled, busy, badge, leadingIcon,
}: PayButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="relative flex w-full items-center justify-between rounded-2xl bg-primary px-4 py-5 text-left text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {badge && (
        <span className="absolute -top-2.5 right-3 rounded bg-success px-2.5 py-0.5 text-xs font-semibold text-white">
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
  const [offers, setOffers] = useState<Offer[]>([]);
  const [notice, setNotice] = useState("");
  const [lastApp, setLastApp] = useState<UpiAppId | null>(null);
  const [canPickContact, setCanPickContact] = useState(false);
  const autoFill = useRef<{ pin?: string; city?: string; state?: string }>({});
  const autoPay = useRef(false);

  const { register, handleSubmit, reset, getValues, setValue, watch, formState: { errors } } = useForm<CustomerInput>({
    resolver: zodResolver(customerSchema),
    mode: "onBlur",
  });

  useEffect(() => {
    const s = loadSavedCustomer();
    if (s) { reset(s); setSaved(s); setEditing(false); }
    setLastApp(loadLastUpiApp());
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
        .catch(() => {});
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
      .catch(() => {});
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

  async function onSubmit(customer: CustomerInput, method: Method, upiApp?: UpiAppId) {
    setServerError("");
    saveCustomer(customer);
    setSaved(customer);
    if (upiApp) { saveLastUpiApp(upiApp); setLastApp(upiApp); }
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

      // Tapping a specific UPI app (GPay / PhonePe / Paytm) opens Razorpay showing only that app, so there is no second "choose your app" screen.
      // Desktop browsers have no UPI apps, so they keep the normal UPI screen (QR / UPI ID).
      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      const app = upiApp ? UPI_APPS.find((a) => a.id === upiApp) : undefined;
      const instrument = method === "upi" && app && isMobile ? { method: "upi", apps: [app.rzp] } : { method };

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
            blocks: { chosen: { name: app ? app.label : METHOD_LABEL[method], instruments: [instrument] } },
            sequence: ["block.chosen"],
            preferences: { show_default_blocks: false },
            // UPI "collect" (typing a UPI ID and approving a request) is deprecated by NPCI; hiding it lands the customer on the app / QR screen.
            hide: [{ method: "upi", flows: ["collect"] }],
          },
        },
        theme: { color: themeColor },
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

  const pay = (m: Method, app?: UpiAppId) =>
    handleSubmit(
      (c) => onSubmit(c, m, app),
      () => {
        setEditing(true);
        setServerError("Please complete your delivery details above.");
      },
    )();

  // "Buy with UPI" on a product page lands here with ?pay=upi. Returning customers (saved details) go straight to UPI;
  // new customers are asked for their details first. Set BUY_NOW_AUTO_PAY = false in lib/constants.ts to always wait for a tap.
  useEffect(() => {
    if (autoPay.current || !ready || loading || lines.length === 0 || outOfStock) return;
    if (new URLSearchParams(window.location.search).get("pay") !== "upi") { autoPay.current = true; return; }
    autoPay.current = true;
    window.history.replaceState(null, "", "/checkout"); // a refresh must not re-open the payment
    if (BUY_NOW_AUTO_PAY && saved) pay("upi", loadLastUpiApp() ?? undefined);
    else setNotice(saved ? "Check your details, then tap a UPI app to pay." : "Add your delivery details above, then tap a UPI app to pay.");
  });

  const razorpayScript = (
    <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
  );

  if (!ready || loading) return <>{razorpayScript}<p role="status">Loading checkout...</p></>;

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
          <span className="text-sm text-muted">100% Secured Payment</span>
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
                  className="w-full rounded-xl bg-primary px-4 py-3 font-medium text-white"
                >
                  Save address
                </button>
              </form>
              <div className="rounded-xl border border-line bg-canvas p-3 text-sm">
                <p className="font-medium">{shipping === 0 ? "Free shipping" : `Shipping ${formatINR(shipping)}`}</p>
                <p className="mt-1 flex items-center gap-2 text-success">
                  Dispatched in 24-48 hours
                  {shipping === 0 && <span className="rounded bg-success px-1.5 text-xs font-medium text-white">Free</span>}
                </p>
              </div>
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
            <SectionLabel>Payment options</SectionLabel>
            <p className="rounded-xl bg-line p-3 text-sm">
              Get {PREPAID_PCT}% extra discount on prepaid / UPI orders. Extra offers may apply on UPI, cards and wallets.
            </p>

            {serverError && (
              <p role="alert" className="rounded-xl bg-danger-soft p-3 text-sm text-danger">{serverError}</p>
            )}
            {notice && !serverError && (
              <p role="status" className="rounded-xl bg-primary-soft p-3 text-sm text-primary">{notice}</p>
            )}

            {outOfStock && (
              <p role="alert" className="rounded-xl bg-warning-soft p-3 text-sm text-amber-800">
                An item in your cart is out of stock. <Link href="/cart" className="underline">Update your cart</Link> to continue.
              </p>
            )}

            <div className="space-y-5 pt-2">
              <div>
                <p className="mb-2 text-xs font-medium text-muted">Pay instantly with your UPI app</p>
                <div className="grid grid-cols-3 gap-2">
                  {[...UPI_APPS].sort((a, b) => Number(b.id === lastApp) - Number(a.id === lastApp)).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => pay("upi", a.id)}
                      disabled={payDisabled}
                      className="flex flex-col items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-2 py-3 text-xs font-semibold transition hover:border-primary hover:bg-primary-soft active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={a.logo} alt="" className="h-8 w-8 object-contain" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                      {payingMethod === "upi" && paying ? "Opening..." : a.label}
                      {a.id === lastApp && !paying && <span className="text-[10px] font-medium text-success">Last used</span>}
                    </button>
                  ))}
                </div>
              </div>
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

            <p className="pt-1 text-center text-xs text-muted">Final amount is confirmed on our server before payment.</p>
          </section>
        </div>
      </div>
    </>
  );
}