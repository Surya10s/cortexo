import type { Prisma } from "@prisma/client";
import { AppError } from "./errors";

type Tx = Prisma.TransactionClient;

/** How long an unpaid order keeps a coupon slot reserved (a Razorpay checkout session is short-lived). */
export const RESERVATION_MS = 30 * 60 * 1000;

/**
 * Atomic reservation of one use of a usage-limited coupon, called inside the SAME transaction that creates the order.
 *
 * A per-coupon Postgres advisory lock serialises concurrent checkouts of the same coupon, so two buyers can no
 * longer both see "1 use left". A slot is taken by: paid uses (usedCount) + other buyers' recent unpaid orders.
 * The buyer's OWN earlier unpaid orders do not count, so closing the payment window and retrying is not blocked.
 * Unpaid orders stop counting when they fail or after RESERVATION_MS, so abandoned checkouts free their slot.
 */
export async function reserveCouponSlot(tx: Tx, couponId: string, buyer: { email: string; phone: string }, now: Date = new Date()): Promise<void> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${couponId}))`;
  const c = await tx.coupon.findUnique({ where: { id: couponId }, select: { usageLimit: true, usedCount: true, isActive: true, expiresAt: true } });
  if (!c || !c.isActive || (c.expiresAt && c.expiresAt < now)) throw new AppError("This coupon isn't valid any more.", "CONFLICT", 409);
  if (c.usageLimit === null) return;
  const others = await tx.order.count({
    where: {
      couponId,
      status: "PENDING",
      createdAt: { gt: new Date(now.getTime() - RESERVATION_MS) },
      NOT: { OR: [{ email: buyer.email }, { phone: buyer.phone }] },
    },
  });
  if (c.usedCount + others >= c.usageLimit) throw new AppError("This coupon has just been fully used.", "CONFLICT", 409);
}
