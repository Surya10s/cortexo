import type { EmailMessage, NotificationKind, SendResult } from "./email";
import { buildEmail, type OrderForEmail } from "./emailTemplates";

// Pure send/retry logic over a small `store` interface, so it is unit-tested without a database.
export const MAX_ATTEMPTS = 5;
/** Minutes to wait after failed attempt 1, 2, 3, 4. */
export const BACKOFF_MIN = [1, 5, 30, 120];
/** A "your order shipped" email that is a day late is noise: stop trying. */
export const MAX_AGE_MS = 24 * 60 * 60 * 1000;
/** While one worker is sending, others must leave the row alone. */
export const LEASE_MS = 3 * 60 * 1000;

export type Claimed = { id: string; orderId: string; type: NotificationKind; toEmail: string; attempts: number; createdAt: Date };
export type OrderView = OrderForEmail & { status: string };

export interface OutboxStore {
  /** Atomically take a PENDING row that is due; null if someone else has it or it is not due. Increments attempts. */
  claim(id: string, now: Date, leaseUntil: Date): Promise<Claimed | null>;
  loadOrder(orderId: string): Promise<OrderView | null>;
  markSent(id: string, messageId: string, now: Date): Promise<void>;
  markFailed(id: string, error: string): Promise<void>;
  scheduleRetry(id: string, error: string, at: Date): Promise<void>;
}

/** Which order states make each message still true/useful. */
const ELIGIBLE: Record<NotificationKind, string[]> = {
  ORDER_CONFIRMED: ["PAID", "SHIPPED", "DELIVERED"],
  ORDER_SHIPPED: ["SHIPPED", "DELIVERED"],
  REVIEW_REQUEST: ["SHIPPED", "DELIVERED"],
};

export type DispatchOutcome = "sent" | "retry" | "failed" | "skipped";

export async function dispatchOne(
  store: OutboxStore,
  id: string,
  send: (to: string, m: EmailMessage) => Promise<SendResult>,
  now: Date = new Date(),
  env: Record<string, string | undefined> = process.env,
): Promise<DispatchOutcome> {
  const row = await store.claim(id, now, new Date(now.getTime() + LEASE_MS));
  if (!row) return "skipped";

  if (now.getTime() - row.createdAt.getTime() > MAX_AGE_MS) {
    await store.markFailed(id, "Expired: not sent within 24 hours");
    return "failed";
  }
  const order = await store.loadOrder(row.orderId);
  if (!order || !ELIGIBLE[row.type].includes(order.status)) {
    await store.markFailed(id, "Order is no longer in a state where this message applies");
    return "failed";
  }

  const res = await send(row.toEmail, buildEmail(row.type, order, env));
  if (res.ok) {
    await store.markSent(id, res.messageId, now);
    return "sent";
  }
  if (!res.retryable || row.attempts >= MAX_ATTEMPTS) {
    await store.markFailed(id, res.error);
    return "failed";
  }
  const wait = BACKOFF_MIN[Math.min(row.attempts, BACKOFF_MIN.length) - 1] ?? BACKOFF_MIN[BACKOFF_MIN.length - 1];
  await store.scheduleRetry(id, res.error, new Date(now.getTime() + wait * 60_000));
  return "retry";
}
