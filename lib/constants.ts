// All money in paise.
export const SHIPPING_FLAT_PAISE = 50 * 100;
export const FREE_SHIPPING_ABOVE_PAISE = 999 * 100; // free when (subtotal - coupon discount) > this
export const MAX_QTY_PER_ITEM = 10;
export const MIN_PAYABLE_PAISE = 100; // Razorpay minimum is Rs.1
export const PAGE_SIZE = 12;

export const PREPAID_PCT = 2;
/** "Buy with UPI" on a product page: when the customer already has saved delivery details, open the UPI payment straight away. */
export const BUY_NOW_AUTO_PAY = true;
/** UPI apps offered as one-tap shortcuts at checkout. `rzp` is Razorpay's app code (see Razorpay "supported UPI apps"). */
export const UPI_APPS = [
  { id: "gpay", rzp: "google_pay", label: "GPay", logo: "/payment/gpay.png" },
  { id: "phonepe", rzp: "phonepe", label: "PhonePe", logo: "/payment/phonepe.png" },
  { id: "paytm", rzp: "paytm", label: "Paytm", logo: "/payment/paytm.png" },
] as const;
export type UpiAppId = (typeof UPI_APPS)[number]["id"];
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

export const SORTS = {
  new: "Newest",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
  rating: "Top rated",
} as const;
export type SortKey = keyof typeof SORTS;

export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@example.com";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
export const formatINR = (paise: number) => inr.format(paise / 100);
