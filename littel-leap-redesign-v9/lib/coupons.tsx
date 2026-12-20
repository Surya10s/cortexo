import type { Coupon } from "@prisma/client";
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
function canonicalEmail(e: string) {
  const [local, domain] = normEmail(e).split("@");
  if (!domain) return normEmail(e);
  if (domain === "gmail.com" || domain === "googlemail.com") {
    return `${local.split("+")[0].replace(/\./g, "")}@gmail.com`;
  }
  return `${local.split("+")[0]}@${domain}`;
}

/** Paid orders (any coupon) / paid orders using one coupon, matched by email OR phone. */
async function paidOrderCount(c: CouponCustomer, couponId?: string) {
  const or: object[] = [];
  if (c.email) {
    const canon = canonicalEmail(c.email);
    const [local, domain] = canon.split("@");
    // Prefix match on the local part covers "+tag" variants; dotted gmail variants are checked below.
    or.push({ email: { equals: normEmail(c.email), mode: "insensitive" } });
    if (domain) or.push({ email: { startsWith: `${local}+`, mode: "insensitive" }, AND: { email: { endsWith: `@${domain}`, mode: "insensitive" } } });
  }
  if (c.phone) or.push({ phone: c.phone.trim() });
  if (or.length === 0) return 0;
  const rows = await prisma.order.findMany({
    where: { status: { in: [...PAID_STATUSES] }, ...(couponId ? { couponId } : {}), OR: or },
    select: { email: true, phone: true },
    take: 50,
  });
  // Final exact check in JS so dotted-gmail and +tag variants are caught precisely.
  const mine = c.email ? canonicalEmail(c.email) : null;
  return rows.filter((r) => (mine && canonicalEmail(r.email) === mine) || (c.phone && r.phone === c.phone.trim())).length;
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
