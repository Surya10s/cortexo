import { Prisma, type Coupon } from "@prisma/client";
import { prisma } from "./prisma";
import { MIN_PAYABLE_PAISE, PAID_STATUSES, formatINR } from "./constants";
import { classifyOffer, sortOffers, type Offer } from "./offers";

export type { Offer } from "./offers";

export type CouponCustomer = { email?: string | null; phone?: string | null };
export type FailReason = "invalid" | "expired" | "used_up" | "min_spend" | "needs_details" | "not_eligible" | "no_value";
export type CouponResult =
  | { ok: true; couponId: string; code: string; discount: number }
  | { ok: false; error: string; reason?: FailReason; shortBy?: number };

export const normEmail = (e: string) => e.trim().toLowerCase();

/** Gmail ignores dots and "+tag", so a@gmail.com / a.b+x@gmail.com cannot be used to dodge a first-order check. */
export function canonicalEmail(e: string) {
  const [local, domain] = normEmail(e).split("@");
  if (!domain) return normEmail(e);
  if (domain === "gmail.com" || domain === "googlemail.com") {
    return `${local.split("+")[0].replace(/\./g, "")}@gmail.com`;
  }
  return `${local.split("+")[0]}@${domain}`;
}

/**
 * Paid orders (any coupon) / paid orders using one coupon, matched by email OR phone.
 * The database applies the same rules as canonicalEmail(), so every alias of an address is found, whichever one was used first.
 */
async function paidOrderCount(c: CouponCustomer, couponId?: string, db: Pick<Prisma.TransactionClient, "$queryRaw"> = prisma) {
  const mine = c.email ? canonicalEmail(c.email) : null;
  const phone = c.phone?.trim() || null;
  if (!mine && !phone) return 0;
  const local = Prisma.sql`split_part(split_part(lower(trim("email")), '@', 1), '+', 1)`;
  const domain = Prisma.sql`split_part(lower(trim("email")), '@', 2)`;
  const canon = Prisma.sql`CASE WHEN ${domain} IN ('gmail.com', 'googlemail.com') THEN replace(${local}, '.', '') || '@gmail.com' ELSE ${local} || '@' || ${domain} END`;
  const who = [...(mine ? [Prisma.sql`${canon} = ${mine}`] : []), ...(phone ? [Prisma.sql`"phone" = ${phone}`] : [])];
  const rows = await db.$queryRaw<{ n: number }[]>`
    SELECT count(*)::int AS n FROM "Order"
    WHERE "status"::text IN (${Prisma.join([...PAID_STATUSES])})
    ${couponId ? Prisma.sql`AND "couponId" = ${couponId}` : Prisma.empty}
    AND (${Prisma.join(who, " OR ")})`;
  return rows[0]?.n ?? 0;
}

/**
 * For applyPayment: has this buyer already used up a first-order or per-customer coupon on other paid orders?
 * The lock makes two payments that arrive together take turns, so only the first one counts as unused.
 */
export async function couponAlreadyUsed(tx: Prisma.TransactionClient, order: { couponId: string; email: string; phone: string }): Promise<boolean> {
  const c = await tx.coupon.findUnique({ where: { id: order.couponId }, select: { firstOrderOnly: true, perCustomerLimit: true } });
  const limit = c?.firstOrderOnly ? 1 : c?.perCustomerLimit ?? null;
  if (limit === null) return false;
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${order.couponId}))`;
  return (await paidOrderCount(order, order.couponId, tx)) >= limit;
}

type CouponRow = Coupon;

/** Always validate on the server: the browser only displays what this returns. */
export async function validateCoupon(rawCode: string, subtotal: number, customer?: CouponCustomer): Promise<CouponResult> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { ok: false, error: "Enter a coupon code" };
  const c = await prisma.coupon.findUnique({ where: { code } });
  if (!c) return { ok: false, error: "This coupon isn't valid", reason: "invalid" };
  return validateCouponRow(c, subtotal, customer);
}

/** Same rules as validateCoupon, for a row that is already loaded (used to check many coupons without N extra lookups). */
export async function validateCouponRow(c: CouponRow, subtotal: number, customer?: CouponCustomer): Promise<CouponResult> {
  if (!c.isActive) return { ok: false, error: "This coupon isn't valid", reason: "invalid" };
  if (c.expiresAt && c.expiresAt < new Date()) return { ok: false, error: "This coupon has expired", reason: "expired" };
  if (c.usageLimit !== null && c.usedCount >= c.usageLimit) return { ok: false, error: "This coupon has been fully used", reason: "used_up" };
  if (subtotal < c.minSubtotal) {
    return { ok: false, error: `Spend ${formatINR(c.minSubtotal)} or more to use this coupon`, reason: "min_spend", shortBy: c.minSubtotal - subtotal };
  }

  // Customer-based rules need to know who is buying.
  if (c.firstOrderOnly || c.perCustomerLimit !== null) {
    if (!customer?.email || !customer?.phone) {
      return { ok: false, error: "Enter your delivery details first, then apply this coupon.", reason: "needs_details" };
    }
    if (c.firstOrderOnly && (await paidOrderCount(customer)) > 0) {
      return { ok: false, error: "This coupon is only for your first order.", reason: "not_eligible" };
    }
    if (c.perCustomerLimit !== null && (await paidOrderCount(customer, c.id)) >= c.perCustomerLimit) {
      return { ok: false, error: "You have already used this coupon the maximum number of times.", reason: "not_eligible" };
    }
  }

  let discount = c.type === "PERCENT" ? Math.floor((subtotal * c.value) / 100) : c.value;
  if (c.type === "PERCENT" && c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
  discount = Math.max(0, Math.min(discount, subtotal - MIN_PAYABLE_PAISE)); // never go below Rs.1 payable
  if (discount <= 0) return { ok: false, error: "This coupon doesn't apply to your cart", reason: "no_value" };
  return { ok: true, couponId: c.id, code: c.code, discount };
}

/** Public coupons for this cart, usable ones first (biggest saving at the top). */
export async function listOffers(subtotal: number, customer?: CouponCustomer): Promise<Offer[]> {
  const now = new Date();
  const rows = await prisma.coupon.findMany({
    where: { isPublic: true, isActive: true, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
    orderBy: { createdAt: "desc" },
    take: 12,
  });
  const out: Offer[] = [];
  for (const c of rows) {
    const o = classifyOffer(c, await validateCouponRow(c, subtotal, customer));
    if (o) out.push(o);
  }
  return sortOffers(out);
}
