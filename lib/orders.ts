import type { OrderStatus } from "@prisma/client";
import { prisma } from "./prisma";
import { logWarn } from "./logger";
import { notifyInBackground } from "./notifications";
import { revalidateCatalog } from "./cache";
import { couponAlreadyUsed } from "./coupons";
import { fetchRazorpayOrderPayments } from "./razorpay";
import { logError } from "./logger";
import { ALLOWED_TRANSITIONS, applyPayment, applyStatusChange, applyStockRecheck, type StatusExtra } from "./orderLogic";

export { ALLOWED_TRANSITIONS };

// Supabase poolers add latency; the default 5s interactive-transaction timeout is too tight for multi-line orders.
const TX = { maxWait: 5000, timeout: 15000 };

/**
 * Idempotent PENDING/FAILED -> PAID (see orderLogic.applyPayment). Only the call that actually confirmed the
 * payment queues the confirmation email, and it is sent AFTER the response, so the customer is never kept waiting.
 */
export async function markOrderPaid(razorpayOrderId: string, paymentId: string, paidAmount?: number) {
  const { order, outcome } = await prisma.$transaction((tx) => applyPayment(tx, razorpayOrderId, paymentId, paidAmount, couponAlreadyUsed), TX);
  // Money moved but the order was NOT confirmed: make sure this is visible in the logs / alerting, not silently swallowed.
  if (outcome === "not_found" || outcome === "amount_mismatch" || outcome === "cancelled_refund_due" || outcome === "coupon_reused") {
    logWarn("payment.needs_attention", { outcome, razorpayOrderId, paymentId });
  }
  if (order) {
    revalidateCatalog(); // stock just changed: product pages must not keep showing the old count
    // "Confirmed" would be untrue when an item sold out at the same moment: that order is held until
    // the admin restocks and uses Re-check stock (which sends the confirmation then).
    if (!order.stockShort) notifyInBackground(order.id, "ORDER_CONFIRMED");
  }
  return order;
}

export async function markOrderFailed(razorpayOrderId: string) {
  await prisma.order.updateMany({ where: { razorpayOrderId, status: "PENDING" }, data: { status: "FAILED" } });
}

export async function changeOrderStatus(id: string, to: OrderStatus, extra?: StatusExtra) {
  const r = await prisma.$transaction((tx) => applyStatusChange(tx, id, to, extra), TX);
  if (r.ok && !r.unchanged) {
    if (to === "CANCELLED") revalidateCatalog(); // a paid order's stock was returned
    if (to === "SHIPPED") notifyInBackground(id, "ORDER_SHIPPED");
    if (to === "DELIVERED") notifyInBackground(id, "REVIEW_REQUEST");
  }
  return r;
}

export async function recheckStock(id: string) {
  const r = await prisma.$transaction((tx) => applyStockRecheck(tx, id), TX);
  if (r.ok) {
    revalidateCatalog();
    notifyInBackground(id, "ORDER_CONFIRMED"); // the order is now really confirmed
  }
  return r;
}

/** Admin confirms the refund was issued in the Razorpay dashboard. Only clears the flag on a cancelled/flagged order. */
export async function markRefunded(id: string) {
  const r = await prisma.order.updateMany({ where: { id, refundDue: true }, data: { refundDue: false } });
  return r.count > 0;
}

/**
 * Safety net for a payment whose webhook never arrived AND whose customer closed the browser before the confirmation ran.
 * Asks Razorpay directly about orders that still look unpaid and confirms the ones that were in fact captured.
 */
export async function reconcileUnpaidOrders({ olderThanMin, newerThanMin, take = 15 }: { olderThanMin: number; newerThanMin: number; take?: number }) {
  const ago = (min: number) => new Date(Date.now() - min * 60_000);
  const orders = await prisma.order.findMany({
    where: { status: { in: ["PENDING", "FAILED"] }, razorpayPaymentId: null, createdAt: { lt: ago(olderThanMin), gt: ago(newerThanMin) } },
    select: { id: true, razorpayOrderId: true }, orderBy: { createdAt: "desc" }, take,
  });
  let recovered = 0;
  for (const o of orders) {
    try {
      const paid = (await fetchRazorpayOrderPayments(o.razorpayOrderId)).find((p) => p.status === "captured" && p.currency === "INR");
      if (!paid) continue;
      logWarn("payment.recovered", { orderId: o.id, paymentId: paid.id });
      await markOrderPaid(o.razorpayOrderId, paid.id, Number(paid.amount));
      recovered++;
    } catch (e) { logError("payment.reconcile", e, { orderId: o.id }); }
  }
  return { paymentsChecked: orders.length, paymentsRecovered: recovered };
}

/** Run from a scheduler. Abandoned checkouts -> FAILED; never-paid FAILED rows older than 30 days are deleted. */
export async function cleanupAbandonedOrders() {
  const day = 24 * 60 * 60 * 1000;
  const stale = await prisma.order.updateMany({ where: { status: "PENDING", createdAt: { lt: new Date(Date.now() - day) } }, data: { status: "FAILED" } });
  const removed = await prisma.order.deleteMany({
    where: { status: "FAILED", razorpayPaymentId: null, refundDue: false, createdAt: { lt: new Date(Date.now() - 30 * day) } },
  });
  return { markedFailed: stale.count, deleted: removed.count };
}
