// All money in paise.
export const SHIPPING_FLAT_PAISE = 50 * 100;
export const FREE_SHIPPING_ABOVE_PAISE = 999 * 100; // free when (subtotal - coupon discount) > this
export const MAX_QTY_PER_ITEM = 10;
export const GIFT_NOTE_MAX = 200;
export const MIN_PAYABLE_PAISE = 100; // Razorpay minimum is Rs.1
export const PAGE_SIZE = 24; // a small collection fits on one page

/**
 * A toy priced below this is treated as a typing mistake (₹5 instead of ₹500): the admin refuses to publish it, and one that is
 * already saved stays out of the shop, the cart, checkout and the product feed until the price is corrected.
 */
export const MIN_PRICE_PAISE = 50 * 100;
export const MAX_DISCOUNT_PCT = 80;
/** Prisma filter for "customers may see and buy this". */
export const ON_SALE = { isActive: true, price: { gte: MIN_PRICE_PAISE } } as const;
/** "Bestseller" is only shown for toys that have really sold at least this many. */
export const BESTSELLER_MIN_SOLD = 5;

export const PREPAID_PCT = 2;
/** Order statuses that mean "the customer really paid" (CANCELLED paid orders were refunded, so they do not count). */
export const PAID_STATUSES = ["PAID", "SHIPPED", "DELIVERED"] as const;

export const calcShipping = (subtotal: number) =>
  subtotal > FREE_SHIPPING_ABOVE_PAISE ? 0 : SHIPPING_FLAT_PAISE;

/**
 * SINGLE source of truth for order maths. The checkout page, the coupon check, the server
 * (which creates the Razorpay order) and every receipt all use this, so the amount the
 * customer sees is always the amount Razorpay charges.
 *
 *   afterCoupon = subtotal - coupon discount
 *   shipping    = free when afterCoupon > Rs.999, else Rs.50
 *   prepaid     = PREPAID_PCT % of (afterCoupon + shipping)   [every method here is prepaid]
 *   total       = afterCoupon + shipping - prepaid            [never below Rs.1]
 */
export function priceOrder(subtotal: number, couponDiscount = 0) {
  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const shipping = calcShipping(afterCoupon);
  const gross = afterCoupon + shipping;
  const prepaid = Math.min(Math.round((gross * PREPAID_PCT) / 100), Math.max(0, gross - MIN_PAYABLE_PAISE));
  return { subtotal, discount: couponDiscount, shipping, prepaidDiscount: prepaid, total: gross - prepaid };
}

export const discountPercent = (price: number, mrp?: number | null) =>
  mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

/** Why this price must not go live, or null when it is fine. */
export function priceProblem(price: number, mrp?: number | null): string | null {
  if (price < MIN_PRICE_PAISE) return `Under ${formatINR(MIN_PRICE_PAISE)}. Check for a missing zero.`;
  if (discountPercent(price, mrp) > MAX_DISCOUNT_PCT) return `More than ${MAX_DISCOUNT_PCT}% below the MRP. Check both prices.`;
  return null;
}

export const SORTS = {
  popular: "Most popular",
  new: "Newest",
  bestselling: "Best selling",
  rating: "Top rated",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
} as const;
export type SortKey = keyof typeof SORTS;

export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@example.com";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const inrWhole = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
/** ₹1,249 for whole rupees, ₹1,077.02 when there are paise. */
export const formatINR = (paise: number) => (paise % 100 === 0 ? inrWhole : inr).format(paise / 100);
