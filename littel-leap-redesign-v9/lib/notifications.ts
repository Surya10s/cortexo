import { after } from "next/server";
import type { NotificationType } from "@prisma/client";
import { prisma } from "./prisma";
import { logError, logWarn } from "./logger";
import { getEmailConfig, isValidEmail, sendEmail } from "./email";
import { dispatchOne, type DispatchOutcome, type OutboxStore } from "./notificationLogic";
import { isLocalSiteUrl, siteUrl } from "./emailTemplates";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/**
 * Run work AFTER the HTTP response has been sent, so the customer never waits for the email API.
 * (Outside a request, e.g. a script, it simply runs in the background.)
 */
export function afterResponse(fn: () => Promise<unknown>) {
  const run = () => fn().catch((e) => logError("notify.background", e));
  try { after(run); } catch { void run(); }
}

const store: OutboxStore = {
  async claim(id, now, leaseUntil) {
    const r = await prisma.notification.updateMany({
      where: { id, status: "PENDING", nextAttemptAt: { lte: now } },
      data: { attempts: { increment: 1 }, nextAttemptAt: leaseUntil },
    });
    if (r.count === 0) return null;
    const n = await prisma.notification.findUnique({ where: { id } });
    return n ? { id: n.id, orderId: n.orderId, type: n.type, toEmail: n.toEmail, attempts: n.attempts, createdAt: n.createdAt } : null;
  },
  async loadOrder(orderId) {
    return prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true, accessToken: true, orderNumber: true, customerName: true, status: true,
        subtotal: true, discount: true, prepaidDiscount: true, shippingFee: true, total: true,
        addressLine1: true, addressLine2: true, city: true, state: true, pincode: true,
        trackingCarrier: true, trackingNumber: true,
        items: { select: { name: true, price: true, quantity: true }, orderBy: { id: "asc" } },
      },
    });
  },
  async markSent(id, messageId, now) {
    await prisma.notification.update({ where: { id }, data: { status: "SENT", providerMessageId: messageId, sentAt: now, lastError: null } });
  },
  async markFailed(id, error) {
    await prisma.notification.update({ where: { id }, data: { status: "FAILED", lastError: error.slice(0, 300) } });
  },
  async scheduleRetry(id, error, at) {
    await prisma.notification.update({ where: { id }, data: { nextAttemptAt: at, lastError: error.slice(0, 300) } });
  },
};

/** Queue a message once per (order, type). Safe to call repeatedly: a duplicate is ignored. Returns the row id or null. */
export async function enqueue(orderId: string, type: NotificationType): Promise<string | null> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { email: true } });
  if (!order) return null;
  const to = order.email.trim().toLowerCase();
  if (!isValidEmail(to)) { logWarn("notify.bad_email", { orderId, type }); return null; }
  try {
    const n = await prisma.notification.create({ data: { orderId, type, toEmail: to } });
    return n.id;
  } catch (e) {
    if ((e as { code?: string })?.code === "P2002") return null; // already queued
    throw e;
  }
}

/** Try to send one queued email now. No-ops (leaving it queued) until email is configured. */
export async function dispatch(id: string): Promise<DispatchOutcome> {
  const cfg = getEmailConfig();
  if (!cfg) { logWarn("notify.not_configured"); return "skipped"; }
  // Never email customers a link to localhost. The email stays queued and goes out (with the right link) from the
  // next cron run after NEXT_PUBLIC_SITE_URL is set to the live https:// domain.
  if (process.env.NODE_ENV === "production" && isLocalSiteUrl(siteUrl())) {
    logError("notify.site_url_missing", new Error(`Email links would point to ${siteUrl()}; set NEXT_PUBLIC_SITE_URL to your live domain`));
    return "skipped";
  }
  return dispatchOne(store, id, (to, m) => sendEmail(to, m, cfg));
}

/** Queue + send in the background. Never throws: a notification problem must not affect an order. */
export function notifyInBackground(orderId: string, type: NotificationType) {
  afterResponse(async () => {
    const id = await enqueue(orderId, type);
    if (id) await dispatch(id);
  });
}

/** Admin "Send again": replaces the row (fresh timestamps, so the 24h expiry restarts) and sends immediately. */
export async function sendAgain(orderId: string, type: NotificationType): Promise<DispatchOutcome | "no_email"> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { email: true } });
  if (!order) return "skipped";
  const to = order.email.trim().toLowerCase();
  if (!isValidEmail(to)) return "no_email";
  const n = await prisma.$transaction(async (tx) => {
    await tx.notification.deleteMany({ where: { orderId, type } });
    return tx.notification.create({ data: { orderId, type, toEmail: to } });
  });
  return dispatch(n.id);
}

const envDays = (name: string, d: number) => {
  const v = Number(process.env[name]);
  return Number.isFinite(v) && v >= 0 ? v : d;
};

/**
 * Safety net, run by the scheduler every few minutes:
 *  1. queue messages that were missed (process died between the order change and the insert),
 *  2. queue the review request N days after shipping (even if nobody marks the order Delivered),
 *  3. send everything that is due, including retries.
 */
export async function processOutbox(limit = 25) {
  const now = Date.now();
  const missingConfirm = await prisma.order.findMany({
    where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] }, stockShort: false, createdAt: { gt: new Date(now - 2 * DAY) }, notifications: { none: { type: "ORDER_CONFIRMED" } } },
    select: { id: true }, take: 50,
  });
  const missingShipped = await prisma.order.findMany({
    where: { status: { in: ["SHIPPED", "DELIVERED"] }, shippedAt: { gt: new Date(now - DAY) }, notifications: { none: { type: "ORDER_SHIPPED" } } },
    select: { id: true }, take: 50,
  });
  const reviewAfter = envDays("REVIEW_REQUEST_AFTER_DAYS", 7);
  // Bounded window so switching this on does not message every historic order at once.
  const dueReview = await prisma.order.findMany({
    where: {
      status: { in: ["SHIPPED", "DELIVERED"] },
      shippedAt: { lte: new Date(now - reviewAfter * DAY), gt: new Date(now - (reviewAfter + 14) * DAY) },
      notifications: { none: { type: "REVIEW_REQUEST" } },
    },
    select: { id: true }, take: 50,
  });
  let queued = 0;
  for (const [rows, type] of [[missingConfirm, "ORDER_CONFIRMED"], [missingShipped, "ORDER_SHIPPED"], [dueReview, "REVIEW_REQUEST"]] as const) {
    for (const o of rows) { try { if (await enqueue(o.id, type)) queued++; } catch (e) { logError("notify.reconcile", e, { orderId: o.id, type }); } }
  }

  const due = await prisma.notification.findMany({
    where: { status: "PENDING", nextAttemptAt: { lte: new Date() } }, orderBy: { createdAt: "asc" }, take: limit, select: { id: true },
  });
  const tally: Record<DispatchOutcome, number> = { sent: 0, retry: 0, failed: 0, skipped: 0 };
  for (const n of due) {
    try { tally[await dispatch(n.id)]++; } catch (e) { logError("notify.dispatch", e, { id: n.id }); }
  }
  return { queued, due: due.length, ...tally };
}
