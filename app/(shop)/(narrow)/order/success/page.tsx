import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/constants";
import { optimizeImage } from "@/lib/image";
import AutoRefresh from "@/components/Autorefresh";
import { constEq } from "@/lib/session";
import { REVIEWABLE } from "@/lib/reviews";
import { orderToken } from "@/lib/orderAccess";
import { TrackOnView } from "@/components/Analytics";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your order", robots: { index: false } };

const display = "font-heading";
const grid = {
  backgroundImage: "linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px)",
  backgroundSize: "40px 40px",
};
const card = "rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6";
const eyebrow = "font-heading text-base font-semibold text-primary";

const STEPS = [
  { title: "Order placed", description: "We have received your order." },
  { title: "Payment confirmed", description: "Your payment has been confirmed." },
  { title: "Processing", description: "We are preparing your items." },
  { title: "Shipped", description: "Your package is on its way." },
  { title: "Delivered", description: "Your order has been delivered." },
];

// Line icons (24x24, stroke).
const ICONS = {
  truck: <><path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="1.6" /><circle cx="17" cy="18" r="1.6" /></>,
  box: <><path d="M21 8l-9-5-9 5v8l9 5 9-5z" /><path d="M3 8l9 5 9-5" /><path d="M12 13v8" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="M8 12l3 3 5-6" /></>,
  alert: <><path d="M12 3l10 18H2z" /><path d="M12 10v5" /><path d="M12 18v.01" /></>,
  x: <><circle cx="12" cy="12" r="9" /><path d="M9 9l6 6M15 9l-6 6" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
};

function Icon({ name, size = 22 }: { name: keyof typeof ICONS; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

// Always show Indian time, whatever timezone the server runs in.
function formatDate(date: Date | null | undefined) {
  if (!date) return null;
  return new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }).format(date);
}

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ orderId?: string; t?: string }> }) {
  const { orderId, t: urlToken } = await searchParams;
  const t = await orderToken(orderId, urlToken);

  const found = orderId ? await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } }) : null;
  // The page shows personal details, so the customer's secret access token is required.
  const order = found && t && constEq(t, found.accessToken) ? found : null;

  if (!order) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-white"><Icon name="x" size={28} /></span>
        <h1 className={`${display} mt-5 text-2xl font-extrabold tracking-tight`}>Order not found</h1>
        <p className="mt-2 text-sm text-ink-soft">We couldn&apos;t find that order. Please use the link from your order confirmation, or track it with your order number.</p>
        <Link href="/track" className="mt-6 inline-block rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark">Track your order</Link>
      </div>
    );
  }

  const products = await prisma.product.findMany({
    where: { id: { in: order.items.map((i) => i.productId) } },
    select: { id: true, slug: true, image: true },
  });
  const productOf = new Map<string, { slug: string; image: string }>(products.map((p) => [p.id, { slug: p.slug, image: p.image }]));

  const canReview = REVIEWABLE.includes(order.status);
  const paid = ["PAID", "SHIPPED", "DELIVERED"].includes(order.status);
  const pending = order.status === "PENDING";
  const cancelled = order.status === "CANCELLED";
  const failed = order.status === "FAILED";
  const exceptional = failed || cancelled;
  const stockShort = paid && order.stockShort;

  const currentStep = order.status === "PENDING" ? 1 : order.status === "PAID" ? 2 : order.status === "SHIPPED" ? 3 : order.status === "DELIVERED" ? 4 : 0;

  const icon: keyof typeof ICONS = stockShort ? "alert" : order.status === "DELIVERED" ? "check" : order.status === "SHIPPED" ? "truck" : order.status === "PAID" ? "box" : pending ? "clock" : "x";

  const heading = stockShort ? "Payment received, stock check pending"
    : order.status === "DELIVERED" ? "Your order has been delivered"
    : order.status === "SHIPPED" ? "Your order is on its way"
    : order.status === "PAID" ? "Thank you, your order is confirmed"
    : pending ? "Confirming your payment"
    : cancelled ? "This order was cancelled"
    : "Payment not completed";

  const message = stockShort ? "An item became unavailable when your payment arrived. We are checking stock and will contact you shortly."
    : order.status === "DELIVERED" ? "Thank you for shopping with us. We hope you enjoy your purchase."
    : order.status === "SHIPPED" ? "Your package has been shipped. Follow its progress below."
    : order.status === "PAID" ? "Your payment was successful and we are preparing your order."
    : pending ? "We are waiting for payment confirmation. This page refreshes automatically."
    : failed ? "Your payment was not completed. If money was deducted, please contact support."
    : order.razorpayPaymentId ? "Your payment will be refunded. Please contact support if you need assistance."
    : "This order was cancelled and no payment was recorded.";

  const statusTone = paid ? "border-white/30 bg-surface text-ink" : pending ? "border-amber-300/40 bg-amber-300/15 text-amber-200" : "border-red-300/40 bg-red-400/15 text-red-200";

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-8">
      {pending && <AutoRefresh />}
      {paid && (
        <TrackOnView event="purchase" orderId={order.id} value={order.total}
          items={order.items.map((i) => ({ id: i.productId, name: i.name, price: i.price, quantity: i.quantity }))} />
      )}

      {/* Status hero */}
      <section className="relative overflow-hidden rounded-4xl bg-primary px-6 py-10 text-center text-white sm:py-12">
        <div className="pointer-events-none absolute inset-0" style={grid} aria-hidden="true" />
        <div className="relative">
          <span className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${exceptional || stockShort ? "bg-white/10 ring-1 ring-white/30" : "bg-surface text-ink"}`}>
            <Icon name={icon} size={28} />
          </span>
          <p className="mt-6 font-heading text-sm font-semibold text-white/85">Order #{order.orderNumber}</p>
          <h1 className={`${display} mx-auto mt-2 max-w-xl text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl`}>{heading}</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-white/70">{message}</p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-semibold ${statusTone}`}>
              {pending && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" aria-hidden="true" />}
              {order.status}
            </span>
            <span className="rounded-full border border-white/20 px-3.5 py-1.5 text-white/80">Placed {formatDate(order.createdAt)}</span>
          </div>
          {paid && <p className="mt-4 text-xs text-white/60">Order updates are emailed to <span className="text-white">{order.email}</span></p>}
        </div>
      </section>

      {/* Progress */}
      {!exceptional && (
        <section className={card} aria-labelledby="progress-h">
          <p className={eyebrow}>Progress</p>
          <h2 id="progress-h" className={` mt-1 text-xl font-bold tracking-tight`}>Order tracking</h2>

          <ol className="mt-7 grid gap-0 md:grid-cols-5">
            {STEPS.map((step, i) => {
              const completed = order.status === "DELIVERED" ? true : i < currentStep;
              const active = i === currentStep && order.status !== "DELIVERED";
              const last = i === STEPS.length - 1;
              const title = i === 2 && stockShort ? "Stock verification" : step.title;
              const description = i === 1 && pending ? "Waiting for payment confirmation." : i === 2 && stockShort ? "We are checking product availability." : step.description;
              const when = i === 0 ? formatDate(order.createdAt) : i === 3 ? formatDate(order.shippedAt) : null;

              return (
                <li key={step.title} className="relative flex gap-4 pb-7 md:block md:pb-0 md:pr-3 md:text-center" aria-current={active ? "step" : undefined}>
                  {/* connector: vertical on mobile, horizontal on desktop */}
                  {!last && <span className={`absolute left-5 top-10 h-[calc(100%-2.5rem)] w-0.5 -translate-x-1/2 md:hidden ${completed ? "bg-primary" : "bg-line"}`} aria-hidden="true" />}
                  {!last && <span className={`absolute left-1/2 top-5 hidden h-0.5 w-full -translate-y-1/2 md:block ${completed ? "bg-primary" : "bg-line"}`} aria-hidden="true" />}

                  <span className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold md:mx-auto ${
                    completed ? "border-primary bg-primary text-white" : active ? "border-primary bg-surface text-ink ring-4 ring-ink/10" : "border-line bg-surface text-subtle"}`}>
                    {completed ? <Icon name="check" size={18} /> : i + 1}
                    {active && <span className="absolute inset-0 animate-ping rounded-full border-2 border-black/30" aria-hidden="true" />}
                  </span>

                  <div className="md:mt-3">
                    <h3 className={`text-sm font-semibold ${completed || active ? "text-ink" : "text-subtle"}`}>{title}</h3>
                    <p className="mt-0.5 text-xs leading-5 text-muted">{description}</p>
                    {when && (completed || active) && <p className="mt-1 text-[11px] text-subtle">{when}</p>}
                    <span className="sr-only">{completed ? "Completed" : active ? "Current step" : "Upcoming"}</span>
                  </div>
                </li>
              );
            })}
          </ol>

          {pending && (
            <p role="status" className="mt-6 rounded-xl bg-warning-soft p-4 text-sm text-amber-900"><b>Payment confirmation pending.</b> Please wait while we verify your payment, and avoid placing another order until the status is clear.</p>
          )}
          {stockShort && (
            <p role="status" className="mt-6 rounded-xl bg-surface-alt p-4 text-sm text-ink"><b>Stock verification required.</b> Your payment was received, but an item needs to be checked before fulfilment. We will contact you.</p>
          )}
        </section>
      )}

      {/* Shipment */}
      {paid && (
        <section className={card} aria-labelledby="ship-h">
          <p className={eyebrow}>Delivery</p>
          <h2 id="ship-h" className={` mt-1 text-xl font-bold tracking-tight`}>Shipment details</h2>
          {order.status === "SHIPPED" || order.status === "DELIVERED" || order.trackingNumber ? (
            <dl className="mt-4 grid gap-4 rounded-xl bg-canvas p-4 text-sm sm:grid-cols-2">
              <div><dt className="text-xs text-muted">Delivery partner</dt><dd className="mt-1 font-semibold">{order.trackingCarrier || "Not specified"}</dd></div>
              <div><dt className="text-xs text-muted">Tracking number</dt><dd className="mt-1 break-all font-mono text-[13px] font-semibold">{order.trackingNumber || "Not yet available"}</dd></div>
              {order.shippedAt && <div className="sm:col-span-2"><dt className="text-xs text-muted">Shipped on</dt><dd className="mt-1">{formatDate(order.shippedAt)}</dd></div>}
            </dl>
          ) : (
            <p className="mt-4 rounded-xl bg-canvas p-4 text-sm text-muted">Your shipment details will appear here once your order has been dispatched.</p>
          )}
        </section>
      )}

      {/* Items and totals */}
      <section className={card} aria-labelledby="items-h">
        <p className={eyebrow}>Summary</p>
        <h2 id="items-h" className="mt-1 text-xl font-bold tracking-tight">Order details</h2>

        <ul className="mt-4 divide-y divide-line">
          {order.items.map((item) => {
            const p = productOf.get(item.productId);
            return (
              <li key={item.id} className="flex items-center gap-4 py-4">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-alt">
                  {p?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={optimizeImage(p.image, 160)} alt="" className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="truncate font-medium text-ink">{item.name}</p>
                  <p className="mt-0.5 text-muted">Qty {item.quantity} · {formatINR(item.price)} each</p>
                  {canReview && p?.slug && (
                    <Link className="mt-2 inline-flex items-center gap-1 rounded-full border border-line-strong px-3 py-1 text-xs font-medium hover:border-primary hover:bg-canvas" href={`/products/${p.slug}/review?orderId=${order.id}`}>★ Rate &amp; review this product</Link>
                  )}
                </div>
                <p className="shrink-0 text-sm font-semibold">{formatINR(item.price * item.quantity)}</p>
              </li>
            );
          })}
        </ul>

        <dl className="mt-2 space-y-2.5 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-ink-soft">Subtotal</dt><dd>{formatINR(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between text-success"><dt>Coupon discount{order.couponCode ? ` (${order.couponCode})` : ""}</dt><dd>-{formatINR(order.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-ink-soft">Shipping</dt><dd>{order.shippingFee === 0 ? "Free" : formatINR(order.shippingFee)}</dd></div>
          {order.prepaidDiscount > 0 && <div className="flex justify-between text-success"><dt>Prepaid discount</dt><dd>-{formatINR(order.prepaidDiscount)}</dd></div>}
          <div className="flex items-baseline justify-between border-t border-line pt-3"><dt className="font-semibold">Total</dt><dd className={` text-xl font-extrabold`}>{formatINR(order.total)}</dd></div>
        </dl>
      </section>

      {order.isGift && (
        <section className={card} aria-labelledby="gift-h">
          <h2 id="gift-h" className="font-semibold text-ink">Gift order</h2>
          <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-ink-soft">{order.giftNote ? <>Your message: {order.giftNote}</> : "You didn’t add a message."}</p>
        </section>
      )}

      {/* Delivery address */}
      <section className={card} aria-labelledby="addr-h">
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white"><Icon name="pin" size={18} /></span>
          <div className="min-w-0 text-sm leading-6 text-ink-soft">
            <h2 id="addr-h" className="font-semibold text-ink">Delivery address</h2>
            <p className="mt-1 font-medium text-ink">{order.customerName}</p>
            <p>{order.addressLine1}{order.addressLine2 ? `, ${order.addressLine2}` : ""}</p>
            <p>{order.city}, {order.state} - {order.pincode}</p>
            <p className="mt-1 text-muted">{order.phone} · {order.email}</p>
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {exceptional && <Link href="/checkout" className="rounded-full border border-primary bg-primary px-7 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark">Try again</Link>}
        <Link href="/shop" className={`rounded-full border px-7 py-3 text-sm font-semibold transition ${exceptional ? "border-line-strong hover:bg-surface-alt" : "border-primary bg-primary text-white hover:bg-primary-dark"}`}>Continue shopping</Link>
        <Link href="/track" className="rounded-full border border-line-strong px-7 py-3 text-sm font-semibold transition hover:bg-surface-alt">Track another order</Link>
      </div>
    </div>
  );
}