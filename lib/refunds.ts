import type { RefundStatus } from "@prisma/client";
import { prisma } from "./prisma";
import { createRazorpayRefund, listRazorpayRefunds } from "./razorpay";
import { canMoveRefund, mapRazorpayRefundStatus, refundProblem, refundableAmount, type RefundState } from "./refundLogic";
import { logError, logWarn } from "./logger";

/** Order states whose payment was captured. CANCELLED is included: a paid order cancelled before shipping is refunded here. */
const REFUNDABLE_STATUSES = ["PAID", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

export type RefundResult = { ok: true; message: string } | { ok: false; error: string };

type RzRefund = { id: string; amount?: unknown; status?: unknown; receipt?: unknown; payment_id?: unknown };

/** After every change: a fully refunded order no longer needs the "refund due" alert. */
async function clearRefundDueIfDone(orderId: string) {
  const o = await prisma.order.findUnique({ where: { id: orderId }, select: { total: true, refundDue: true, refunds: { select: { amount: true, status: true } } } });
  if (o?.refundDue && refundableAmount(o.total, o.refunds) === 0 && o.refunds.every((r) => r.status !== "CREATING")) {
    await prisma.order.update({ where: { id: orderId }, data: { refundDue: false } });
  }
}

/** Move a refund row forward from what Razorpay reports; never backwards (an old webhook cannot undo a newer state). */
async function applyRazorpayState(refundId: string, rz: RzRefund) {
  const row = await prisma.refund.findUnique({ where: { id: refundId }, select: { status: true, orderId: true, razorpayRefundId: true } });
  if (!row) return;
  const next = mapRazorpayRefundStatus(rz.status);
  // Exception to "only forward": a row we gave up on (FAILED, never linked) that Razorpay did receive after all.
  const revived = row.status === "FAILED" && !row.razorpayRefundId && next !== "FAILED";
  if (!revived && !canMoveRefund(row.status as RefundState, next)) return;
  await prisma.refund.update({ where: { id: refundId }, data: { status: next as RefundStatus, razorpayRefundId: rz.id, error: next === "FAILED" ? "Razorpay could not process this refund." : null } });
  await clearRefundDueIfDone(row.orderId);
}

/** A Razorpay API rejection (bad request, over-refund, payment not captured...) as opposed to a network problem. */
function rejection(e: unknown): string | null {
  const err = e as { statusCode?: number; error?: { description?: string } };
  if (typeof err?.statusCode === "number" && err.statusCode >= 400 && err.statusCode < 500) {
    return err.error?.description || "Razorpay rejected the refund.";
  }
  return null;
}

/**
 * Refund `amount` paise of an order's payment through Razorpay.
 * 1. Under a per-order lock: check what is left to refund and save the refund as CREATING (it counts at once,
 *    so two admins clicking together cannot both refund the last rupees).
 * 2. Call Razorpay with our row id as the receipt.
 * 3. On a lost response, look the refund up on Razorpay by that receipt instead of guessing.
 */
export async function refundOrder(orderId: string, amount: number | null, reason: string): Promise<RefundResult> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { id: true, orderNumber: true, status: true, total: true, razorpayPaymentId: true } });
  if (!order) return { ok: false, error: "Order not found." };
  if (!order.razorpayPaymentId || !(REFUNDABLE_STATUSES as readonly string[]).includes(order.status)) {
    return { ok: false, error: "Only paid orders can be refunded." };
  }
  const paymentId = order.razorpayPaymentId;

  let refundId: string;
  try {
    refundId = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${"refund:" + orderId}))`;
      const existing = await tx.refund.findMany({ where: { orderId }, select: { amount: true, status: true } });
      const problem = refundProblem(amount, refundableAmount(order.total, existing));
      if (problem) throw new RefundRefused(problem);
      const row = await tx.refund.create({ data: { orderId, amount: amount!, reason: reason || null, status: "CREATING" } });
      return row.id;
    });
  } catch (e) {
    if (e instanceof RefundRefused) return { ok: false, error: e.message };
    throw e;
  }

  try {
    const rz = await createRazorpayRefund(paymentId, amount!, refundId, {
      order_number: String(order.orderNumber),
      ...(reason ? { reason: reason.slice(0, 250) } : {}),
    });
    await applyRazorpayState(refundId, rz as RzRefund);
    const st = mapRazorpayRefundStatus((rz as RzRefund).status);
    return st === "FAILED"
      ? { ok: false, error: "Razorpay could not process this refund. Nothing was sent; you can try again." }
      : { ok: true, message: st === "PROCESSED" ? "Refund processed." : "Refund started. The customer usually gets it in 5-7 working days." };
  } catch (e) {
    const rejected = rejection(e);
    if (rejected) {
      await prisma.refund.update({ where: { id: refundId }, data: { status: "FAILED", error: rejected.slice(0, 300) } });
      return { ok: false, error: `Razorpay refused the refund: ${rejected}` };
    }
    // Network problem or timeout: the refund may or may not exist on Razorpay. Keep it counted (CREATING) and reconcile.
    logError("refund.uncertain", e, { orderId, refundId });
    await prisma.refund.update({ where: { id: refundId }, data: { error: "No answer from Razorpay yet. Use 'Check refund status'." } });
    await reconcileOrderRefunds(orderId).catch(() => undefined);
    return { ok: false, error: "Razorpay did not answer in time. The refund was NOT repeated. Use 'Check refund status' in a minute before trying again." };
  }
}

class RefundRefused extends Error {}

/**
 * Ask Razorpay for this payment's refunds and update our rows. Finds refunds that timed out (by receipt),
 * and records refunds made directly in the Razorpay dashboard. A CREATING row that Razorpay never received
 * (older than 10 minutes and not found) is marked FAILED so its amount becomes refundable again.
 */
export async function reconcileOrderRefunds(orderId: string): Promise<{ updated: number }> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { razorpayPaymentId: true, refunds: { select: { id: true, status: true, razorpayRefundId: true, createdAt: true } } } });
  if (!order?.razorpayPaymentId) return { updated: 0 };
  const remote = (await listRazorpayRefunds(order.razorpayPaymentId)) as RzRefund[];
  let updated = 0;
  for (const rz of remote) {
    const mine = order.refunds.find((r) => r.razorpayRefundId === rz.id || r.id === rz.receipt);
    if (mine) { await applyRazorpayState(mine.id, rz); updated++; }
    else { await recordExternalRefund(orderId, rz); updated++; }
  }
  const stale = order.refunds.filter((r) => r.status === "CREATING" && !remote.some((rz) => rz.receipt === r.id) && Date.now() - r.createdAt.getTime() > 10 * 60_000);
  for (const r of stale) {
    await prisma.refund.updateMany({ where: { id: r.id, status: "CREATING" }, data: { status: "FAILED", error: "Razorpay never received this refund. Nothing was sent." } });
    updated++;
  }
  await clearRefundDueIfDone(orderId);
  return { updated };
}

/** A refund made in the Razorpay dashboard: save it so the admin page shows the true refunded total. */
async function recordExternalRefund(orderId: string, rz: RzRefund) {
  const amount = Number(rz.amount);
  if (!rz.id || !Number.isInteger(amount) || amount <= 0) return;
  try {
    await prisma.refund.create({
      data: { orderId, amount, reason: "Made in the Razorpay dashboard", status: mapRazorpayRefundStatus(rz.status) as RefundStatus, razorpayRefundId: rz.id },
    });
  } catch (e) {
    if ((e as { code?: string })?.code !== "P2002") throw e; // already recorded
  }
}

/** Webhook: refund.created / refund.processed / refund.failed. */
export async function handleRefundWebhook(rz: RzRefund) {
  if (!rz?.id) return;
  const row =
    (await prisma.refund.findUnique({ where: { razorpayRefundId: rz.id }, select: { id: true } })) ??
    (typeof rz.receipt === "string" ? await prisma.refund.findUnique({ where: { id: rz.receipt }, select: { id: true } }) : null);
  if (row) return applyRazorpayState(row.id, rz);
  if (typeof rz.payment_id !== "string") return;
  const order = await prisma.order.findFirst({ where: { razorpayPaymentId: rz.payment_id }, select: { id: true } });
  if (!order) { logWarn("refund.webhook_unknown_payment", { refundId: rz.id }); return; }
  await recordExternalRefund(order.id, rz);
  await clearRefundDueIfDone(order.id);
}

/** Daily safety net (cleanup cron): refresh refunds still CREATING/PENDING in case a webhook was missed. */
export async function reconcilePendingRefunds(limit = 20) {
  const rows = await prisma.refund.findMany({
    where: { status: { in: ["CREATING", "PENDING"] }, createdAt: { lt: new Date(Date.now() - 5 * 60_000) } },
    select: { orderId: true }, distinct: ["orderId"], take: limit,
  });
  let checked = 0;
  for (const r of rows) {
    try { await reconcileOrderRefunds(r.orderId); checked++; } catch (e) { logError("refund.reconcile", e, { orderId: r.orderId }); }
  }
  return { refundsChecked: checked };
}
