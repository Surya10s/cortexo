import type { OrderStatus, Prisma } from "@prisma/client";

// Pure transaction logic (takes a `tx`), so it can be unit-tested without a database.
type Tx = Prisma.TransactionClient;

// Which manual status changes the admin may make. PAID can only be set by a verified payment.
export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CANCELLED"],
  FAILED: ["CANCELLED"],
  PAID: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export type PaymentOutcome = "paid" | "not_found" | "amount_mismatch" | "cancelled_refund_due" | "coupon_reused" | "duplicate";

/** Always touch product rows in the same order, so two orders sharing products wait for each other instead of deadlocking. */
const inLockOrder = <T extends { productId: string }>(items: T[]): T[] =>
  [...items].sort((a, b) => (a.productId < b.productId ? -1 : a.productId > b.productId ? 1 : 0));

/** Deduct stock for every line all-or-nothing. Returns the name-less list of products that fell short. */
async function deductAll(tx: Tx, items: { productId: string; quantity: number }[]): Promise<boolean> {
  const done: { productId: string; quantity: number }[] = [];
  for (const i of inLockOrder(items)) {
    const r = await tx.product.updateMany({ where: { id: i.productId, stock: { gte: i.quantity } }, data: { stock: { decrement: i.quantity } } });
    if (r.count === 0) {
      for (const d of done) await tx.product.update({ where: { id: d.productId }, data: { stock: { increment: d.quantity } } });
      return false;
    }
    done.push(i);
  }
  return true;
}

/**
 * Idempotent PENDING/FAILED -> PAID. Only the call that flips the status deducts stock and counts the coupon.
 * Amount mismatch and already-cancelled orders are recorded with refundDue instead of being confirmed.
 */
export async function applyPayment(
  tx: Tx, razorpayOrderId: string, paymentId: string, paidAmount?: number,
  /** Says whether this buyer already used a one-per-customer coupon on another PAID order (lib/coupons.tsx). */
  couponAlreadyUsed?: (tx: Tx, order: { id: string; couponId: string; email: string; phone: string }) => Promise<boolean>,
) {
  const current = await tx.order.findUnique({ where: { razorpayOrderId } });
  if (!current) return { outcome: "not_found" as PaymentOutcome, order: null };

  if (paidAmount !== undefined && paidAmount !== current.total) {
    console.error(`Amount mismatch on order ${current.id}: paid ${paidAmount}, expected ${current.total}`);
    if (current.status === "PENDING" || current.status === "FAILED") {
      await tx.order.update({ where: { id: current.id }, data: { razorpayPaymentId: paymentId, refundDue: true } });
    }
    return { outcome: "amount_mismatch" as PaymentOutcome, order: null };
  }

  if (current.status === "CANCELLED") {
    if (!current.refundDue) await tx.order.update({ where: { id: current.id }, data: { razorpayPaymentId: paymentId, refundDue: true } });
    return { outcome: "cancelled_refund_due" as PaymentOutcome, order: null };
  }

  // Someone can open several discounted checkouts and only then pay them. The first payment gets the discount; any later one
  // is not fulfilled and is flagged for a refund. Checked here because only a payment proves the coupon was used.
  if (couponAlreadyUsed && current.couponId && (current.status === "PENDING" || current.status === "FAILED")
    && (await couponAlreadyUsed(tx, { id: current.id, couponId: current.couponId, email: current.email, phone: current.phone }))) {
    const r = await tx.order.updateMany({ where: { razorpayOrderId, status: { in: ["PENDING", "FAILED"] } }, data: { status: "CANCELLED", razorpayPaymentId: paymentId, refundDue: true } });
    return { outcome: (r.count > 0 ? "coupon_reused" : "duplicate") as PaymentOutcome, order: null };
  }

  const res = await tx.order.updateMany({ where: { razorpayOrderId, status: { in: ["PENDING", "FAILED"] } }, data: { status: "PAID", razorpayPaymentId: paymentId } });
  if (res.count === 0) {
    // Lost a race. Usually another confirmation of the same payment, but if the order was cancelled in between, the money is owed back.
    const late = await tx.order.updateMany({ where: { razorpayOrderId, status: "CANCELLED", refundDue: false, razorpayPaymentId: null }, data: { razorpayPaymentId: paymentId, refundDue: true } });
    return { outcome: (late.count > 0 ? "cancelled_refund_due" : "duplicate") as PaymentOutcome, order: null };
  }

  let o = await tx.order.findUniqueOrThrow({ where: { razorpayOrderId }, include: { items: true } });
  if (!(await deductAll(tx, o.items))) {
    o = await tx.order.update({ where: { id: o.id }, data: { stockShort: true }, include: { items: true } });
  }
  // Popularity signal for "Most popular / Best selling" sorting. Counted once, here, where the order is confirmed paid.
  for (const i of inLockOrder(o.items)) await tx.product.updateMany({ where: { id: i.productId }, data: { soldCount: { increment: i.quantity } } });
  if (o.couponId) await tx.coupon.update({ where: { id: o.couponId }, data: { usedCount: { increment: 1 } } });
  return { outcome: "paid" as PaymentOutcome, order: o };
}

export type StatusExtra = { trackingCarrier: string | null; trackingNumber: string | null; shippedAt: Date };

export async function applyStatusChange(tx: Tx, id: string, to: OrderStatus, extra?: StatusExtra): Promise<{ ok: boolean; error?: string; unchanged?: boolean }> {
  const o = await tx.order.findUnique({ where: { id }, include: { items: true } });
  if (!o) return { ok: false, error: "Order not found" };
  if (o.status === to) return { ok: true, unchanged: true };
  if (!ALLOWED_TRANSITIONS[o.status].includes(to)) return { ok: false, error: `Cannot change ${o.status} to ${to}` };
  if (to === "SHIPPED" && o.stockShort) {
    return { ok: false, error: "Stock was short when this was paid. Use “Re-check stock” once restocked, or cancel and refund." };
  }
  // Guard on the current status so a double-click cannot restock twice.
  const res = await tx.order.updateMany({ where: { id, status: o.status }, data: { status: to, ...(to === "SHIPPED" && extra ? extra : {}) } });
  if (res.count === 0) return { ok: false, error: "Order changed, please reload" };
  if (to === "CANCELLED" && o.status === "PAID") {
    if (!o.stockShort) {
      for (const i of inLockOrder(o.items)) await tx.product.update({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } });
    }
    for (const i of inLockOrder(o.items)) await tx.product.updateMany({ where: { id: i.productId, soldCount: { gte: i.quantity } }, data: { soldCount: { decrement: i.quantity } } });
    if (o.couponId) await tx.coupon.updateMany({ where: { id: o.couponId, usedCount: { gt: 0 } }, data: { usedCount: { decrement: 1 } } });
    await tx.order.update({ where: { id }, data: { refundDue: true } });
  }
  return { ok: true };
}

/** For a paid order flagged stockShort: after restocking, try to deduct now (all-or-nothing) and clear the flag. */
export async function applyStockRecheck(tx: Tx, id: string): Promise<{ ok: boolean; error?: string }> {
  const o = await tx.order.findUnique({ where: { id }, include: { items: true } });
  if (!o) return { ok: false, error: "Order not found" };
  if (o.status !== "PAID" || !o.stockShort) return { ok: false, error: "This order does not need a stock re-check." };
  const claimed = await tx.order.updateMany({ where: { id, status: "PAID", stockShort: true }, data: { stockShort: false } });
  if (claimed.count === 0) return { ok: false, error: "Order changed, please reload" };
  if (!(await deductAll(tx, o.items))) {
    // Roll the flag back by throwing is not possible for a returned error, so restore it explicitly.
    await tx.order.update({ where: { id }, data: { stockShort: true } });
    return { ok: false, error: "There is still not enough stock for every item. Restock first." };
  }
  return { ok: true };
}
