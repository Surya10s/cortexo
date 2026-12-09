import { prisma } from "./prisma";
import { MIN_PAYABLE_PAISE, PAID_STATUSES, formatINR } from "./constants";

export type CouponCustomer = { email?: string | null; phone?: string | null };
export type CouponResult =
  | { ok: true; couponId: string; code: string; discount: number }
  | { ok: false; error: string };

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

/** Always validate on the server: the browser only displays what this returns. */
export async function validateCoupon(rawCode: string, subtotal: number, customer?: CouponCustomer): Promise<CouponResult> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { ok: false, error: "Enter a coupon code" };
  const c = await prisma.coupon.findUnique({ where: { code } });
  if (!c || !c.isActive) return { ok: false, error: "This coupon isn't valid" };
  if (c.expiresAt && c.expiresAt < new Date()) return { ok: false, error: "This coupon has expired" };
  if (c.usageLimit !== null && c.usedCount >= c.usageLimit) return { ok: false, error: "This coupon has been fully used" };
  if (subtotal < c.minSubtotal) {
    return { ok: false, error: `Spend ${formatINR(c.minSubtotal)} or more to use this coupon` };
  }

  // Customer-based rules need to know who is buying.
  if (c.firstOrderOnly || c.perCustomerLimit !== null) {
    if (!customer?.email || !customer?.phone) {
      return { ok: false, error: "Enter your delivery details first, then apply this coupon." };
    }
    if (c.firstOrderOnly && (await paidOrderCount(customer)) > 0) {
      return { ok: false, error: "This coupon is only for your first order." };
    }
    if (c.perCustomerLimit !== null && (await paidOrderCount(customer, c.id)) >= c.perCustomerLimit) {
      return { ok: false, error: "You have already used this coupon the maximum number of times." };
    }
  }

  let discount = c.type === "PERCENT" ? Math.floor((subtotal * c.value) / 100) : c.value;
  if (c.type === "PERCENT" && c.maxDiscount) discount = Math.min(discount, c.maxDiscount);
  discount = Math.max(0, Math.min(discount, subtotal - MIN_PAYABLE_PAISE)); // never go below Rs.1 payable
  if (discount <= 0) return { ok: false, error: "This coupon doesn't apply to your cart" };
  return { ok: true, couponId: c.id, code: c.code, discount };
}
