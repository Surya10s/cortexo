import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/constants";
import { ALLOWED_TRANSITIONS } from "@/lib/orders";
import ConfirmButton from "@/components/admin/ConfirmButton";
import ActionForm, { SubmitButton } from "@/components/admin/form";
import { Badge, Card, OrderStatusBadge, PageHeader, btnDanger, btnGhost, btnPrimary, inputCls } from "@/components/admin/ui";
import RefundForm from "@/components/admin/RefundForm";
import { refundableAmount, refundedSoFar } from "@/lib/refundLogic";
import { checkRefunds, deleteOrder, issueRefund, markOrderRefunded, recheckOrderStock, resendNotification, saveTracking, shipOrder, updateOrderStatus } from "../../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Order" };

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const o = await prisma.order.findUnique({ where: { id }, include: { items: true, notifications: { orderBy: { createdAt: "asc" } }, refunds: { orderBy: { createdAt: "desc" } } } });
  if (!o) notFound();

  const manualNext = ALLOWED_TRANSITIONS[o.status].filter((s) => s !== "SHIPPED"); // SHIPPED goes through the ship form
  const deletable = (o.status === "PENDING" || o.status === "FAILED" || o.status === "CANCELLED") && o.refunds.length === 0;
  const paid = !!o.razorpayPaymentId && ["PAID", "SHIPPED", "DELIVERED", "CANCELLED"].includes(o.status);
  const refunded = refundedSoFar(o.refunds);
  const refundable = refundableAmount(o.total, o.refunds);
  const refundTone = { CREATING: "amber", PENDING: "amber", PROCESSED: "green", FAILED: "red" } as const;
  const refundLabel = { CREATING: "Checking", PENDING: "Processing", PROCESSED: "Refunded", FAILED: "Failed" } as const;

  return (
    <>
      <Link href="/admin/orders" className="text-sm text-muted hover:underline">&larr; Orders</Link>
      <div className="mt-2">
        <PageHeader title={`Order #${o.orderNumber}`} subtitle={o.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "long", timeStyle: "short" })} action={<OrderStatusBadge status={o.status} />} />
      </div>

      {o.refundDue && (
        <div role="alert" className="mb-5 rounded-lg border border-danger/30 bg-danger-soft p-4 text-sm text-danger">
          A payment ({o.razorpayPaymentId ?? "no id"}) needs to be refunded for this order (cancelled, or the amount paid did not match).
          Use the <b>Refund</b> panel on this page. Cancelling alone does not move money. If you already refunded it in the Razorpay dashboard,
          press &ldquo;Check refund status&rdquo; or clear the alert below.
          <ActionForm action={markOrderRefunded} className="mt-3"><input type="hidden" name="id" value={o.id} />
            <ConfirmButton title="Mark as refunded?" confirmLabel="Yes, it is refunded" message="Only do this after the refund has been issued in the Razorpay dashboard. This clears the refund alert." className={`${btnGhost} text-sm`}>I have refunded this payment</ConfirmButton></ActionForm>
        </div>
      )}
      {o.stockShort && (
        <div role="alert" className="mb-5 rounded-lg border border-danger/30 bg-danger-soft p-4 text-sm text-danger">
          The customer paid, but stock ran out before this order was confirmed (stock was not deducted). Refund the payment in the
          Razorpay dashboard, or restock and ship, then cancel this order.
          <ActionForm action={recheckOrderStock} className="mt-3"><input type="hidden" name="id" value={o.id} /><SubmitButton className={`${btnGhost} text-sm`} pendingText="Checking stock...">Re-check stock and clear this flag</SubmitButton></ActionForm>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Items">
            <ul className="divide-y text-sm">
              {o.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-3 py-2.5"><span>{i.name} <span className="text-muted">x {i.quantity}</span></span><span>{formatINR(i.price * i.quantity)}</span></li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1.5 border-t pt-3 text-sm">
              <div className="flex justify-between"><dt className="text-ink-soft">Subtotal</dt><dd>{formatINR(o.subtotal)}</dd></div>
              {o.discount > 0 && <div className="flex justify-between text-success"><dt>Discount{o.couponCode ? ` (${o.couponCode})` : ""}</dt><dd>-{formatINR(o.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-ink-soft">Shipping</dt><dd>{o.shippingFee === 0 ? "Free" : formatINR(o.shippingFee)}</dd></div>
              {o.prepaidDiscount > 0 && <div className="flex justify-between text-success"><dt>Prepaid discount</dt><dd>-{formatINR(o.prepaidDiscount)}</dd></div>}
              <div className="flex justify-between border-t pt-2 text-base font-semibold"><dt>Total</dt><dd>{formatINR(o.total)}</dd></div>
            </dl>
          </Card>

          {o.isGift && (
            <Card title="Gift order">
              <p className="whitespace-pre-line rounded-lg bg-butter p-4 text-sm text-ink">{o.giftNote || "No message was written. Leave the prices out of the parcel."}</p>
              {o.giftNote && <p className="mt-2 text-xs text-muted">Copy this message onto a card and put it in the parcel. Leave the prices out.</p>}
            </Card>
          )}

          <Card title="Customer and delivery">
            <div className="grid gap-4 text-sm sm:grid-cols-2">
              <div><p className="font-medium">Customer</p><p className="mt-1 text-ink-soft">{o.customerName}<br /><a href={`mailto:${o.email}`} className="underline">{o.email}</a><br /><a href={`tel:${o.phone}`} className="underline">{o.phone}</a></p></div>
              <div><p className="font-medium">Ship to</p><p className="mt-1 text-ink-soft">{o.addressLine1}{o.addressLine2 ? `, ${o.addressLine2}` : ""}<br />{o.city}, {o.state} {o.pincode}</p></div>
            </div>
            <p className="mt-4 break-all border-t pt-3 text-xs text-muted">Razorpay order: {o.razorpayOrderId}<br />Payment: {o.razorpayPaymentId ?? "-"}</p>
          </Card>
        </div>

        <div className="space-y-6">
          {o.status === "PAID" && (
            <Card title="Ship this order" description="Marks it shipped and emails the customer the tracking details.">
              <ActionForm action={shipOrder} className="space-y-3">
                <input type="hidden" name="id" value={o.id} />
                <input name="trackingCarrier" placeholder="Carrier (e.g. Delhivery)" maxLength={60} aria-label="Carrier" className={inputCls} />
                <input name="trackingNumber" placeholder="Tracking number" maxLength={80} aria-label="Tracking number" className={inputCls} />
                <SubmitButton className={`${btnPrimary} w-full`} pendingText="Shipping...">Mark as shipped</SubmitButton>
              </ActionForm>
            </Card>
          )}

          {(o.status === "SHIPPED" || o.status === "DELIVERED") && (
            <Card title="Tracking" description={o.shippedAt ? `Shipped ${o.shippedAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}` : undefined}>
              <ActionForm action={saveTracking} className="space-y-3">
                <input type="hidden" name="id" value={o.id} />
                <input name="trackingCarrier" defaultValue={o.trackingCarrier ?? ""} placeholder="Carrier" maxLength={60} aria-label="Carrier" className={inputCls} />
                <input name="trackingNumber" defaultValue={o.trackingNumber ?? ""} placeholder="Tracking number" maxLength={80} aria-label="Tracking number" className={inputCls} />
                <SubmitButton className={`${btnGhost} w-full`} pendingText="Saving...">Save tracking</SubmitButton>
              </ActionForm>
            </Card>
          )}

          <Card title="Customer emails" description="Sent automatically. Retries happen on their own; use Send again if one failed.">
            <ul className="space-y-3 text-sm">
              {(["ORDER_CONFIRMED", "ORDER_SHIPPED", "REVIEW_REQUEST"] as const).map((type) => {
                const n = o.notifications.find((x) => x.type === type);
                const label = type === "ORDER_CONFIRMED" ? "Order confirmed" : type === "ORDER_SHIPPED" ? "Shipped" : "Review request";
                const applies = type === "ORDER_CONFIRMED" ? ["PAID", "SHIPPED", "DELIVERED"].includes(o.status) : ["SHIPPED", "DELIVERED"].includes(o.status);
                if (!n && !applies) return null;
                return (
                  <li key={type} className="rounded-lg border border-line p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">{label}</span>
                      <Badge tone={!n ? "gray" : n.status === "SENT" ? "green" : n.status === "FAILED" ? "red" : "amber"}>{!n ? "NOT QUEUED" : n.status}</Badge>
                    </div>
                    {n?.sentAt && <p className="mt-1 text-xs text-muted">Sent to {o.email} on {n.sentAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</p>}
                    {n?.lastError && n.status !== "SENT" && <p className="mt-1 break-words text-xs text-danger">{n.lastError}</p>}
                    {(!n || n.status !== "SENT") && applies && (
                      <ActionForm action={resendNotification} className="mt-2">
                        <input type="hidden" name="id" value={o.id} />
                        <input type="hidden" name="type" value={type} />
                        <SubmitButton className={`${btnGhost} w-full`} pendingText="Sending...">Send again</SubmitButton>
                      </ActionForm>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>

          {paid && (
            <Card title="Refund" description={refunded > 0 ? `${formatINR(refunded)} of ${formatINR(o.total)} refunded` : `Paid ${formatINR(o.total)} by Razorpay`}>
              {o.refunds.length > 0 && (
                <ul className="mb-4 space-y-2 text-sm">
                  {o.refunds.map((r) => (
                    <li key={r.id} className="rounded-lg border border-line p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium">{formatINR(r.amount)}</span>
                        <Badge tone={refundTone[r.status]}>{refundLabel[r.status]}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-muted">
                        {r.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}
                        {r.reason ? ` · ${r.reason}` : ""}
                      </p>
                      {r.razorpayRefundId && <p className="mt-0.5 break-all text-xs text-muted">{r.razorpayRefundId}</p>}
                      {r.error && r.status !== "PROCESSED" && <p className="mt-1 text-xs text-danger">{r.error}</p>}
                    </li>
                  ))}
                </ul>
              )}
              {refundable > 0
                ? <RefundForm key={refundable} action={issueRefund} orderId={o.id} refundable={refundable} total={o.total} />
                : <p className="text-sm text-muted">This payment has been fully refunded.</p>}
              <ActionForm action={checkRefunds} className="mt-3">
                <input type="hidden" name="id" value={o.id} />
                <SubmitButton className={`${btnGhost} w-full text-sm`} pendingText="Checking Razorpay...">Check refund status</SubmitButton>
              </ActionForm>
              <p className="mt-2 text-xs text-muted">Refunds go back to the original card/UPI/bank, usually in 5-7 working days. Refunding does not change the order status or stock; cancel the order separately if needed.</p>
            </Card>
          )}

          <Card title="Status">
            <ActionForm action={updateOrderStatus} className="space-y-3">
              <input type="hidden" name="id" value={o.id} />
              <label htmlFor="status" className="sr-only">Order status</label>
              <select id="status" name="status" defaultValue={o.status} className={inputCls}>
                {[o.status, ...manualNext].map((s) => <option key={s}>{s}</option>)}
              </select>
              <SubmitButton disabled={manualNext.length === 0} className={`${btnGhost} w-full`} pendingText="Updating...">Update status</SubmitButton>
              <p className="text-xs text-muted">PAID is set automatically by a verified payment. Cancelling a paid, unshipped order restocks it and flags the payment for refund.</p>
            </ActionForm>
          </Card>

          {deletable && (
            <Card title="Delete order">
              <ActionForm action={deleteOrder}>
                <input type="hidden" name="id" value={o.id} />
                <p className="mb-3 text-xs text-muted">Only unpaid or cancelled orders can be deleted. Paid orders are kept as records.</p>
                <ConfirmButton title="Delete order?" message={`Delete order #${o.orderNumber}? This cannot be undone.`} confirmLabel="Delete order" className={`${btnDanger} w-full`}>Delete order</ConfirmButton>
              </ActionForm>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
