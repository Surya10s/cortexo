import { formatINR } from "./constants";
import type { CouponResult } from "./coupons";

// Pure helpers for the coupon list under "Apply coupon" (no database, so they are unit-tested).
type OfferCoupon = { code: string; description: string | null; type: "PERCENT" | "FLAT"; value: number; maxDiscount: number | null; firstOrderOnly: boolean; perCustomerLimit: number | null };

export type Offer = {
  code: string;
  title: string; // "10% off up to Rs.200"
  description: string | null;
  state: "usable" | "locked" | "check"; // check = depends on delivery details (first-order / per-customer rules)
  discount?: number; // paise, only when usable
  note?: string; // e.g. "Add Rs.200 more to unlock"
};

export const offerTitle = (c: Pick<OfferCoupon, "type" | "value" | "maxDiscount">) =>
  c.type === "PERCENT" ? `${c.value}% off${c.maxDiscount ? ` up to ${formatINR(c.maxDiscount)}` : ""}` : `${formatINR(c.value)} off`;

/** Turns a validation result into what the customer should see (or null = hide it). */
export function classifyOffer(c: OfferCoupon, r: CouponResult): Offer | null {
  const base = { code: c.code, title: offerTitle(c), description: c.description?.trim() || null };
  if (r.ok) return { ...base, state: "usable", discount: r.discount };
  if (r.reason === "min_spend" && r.shortBy) return { ...base, state: "locked", note: `Add ${formatINR(r.shortBy)} more to unlock` };
  if (r.reason === "needs_details") return { ...base, state: "check", note: c.firstOrderOnly ? "For first orders. Enter your details to check." : "Enter your details to check." };
  return null; // expired, used up, already used by this customer...: nothing useful to show
}

export const sortOffers = (offers: Offer[]): Offer[] => {
  const rank = { usable: 0, check: 1, locked: 2 } as const;
  return [...offers].sort((a, b) => rank[a.state] - rank[b.state] || (b.discount ?? 0) - (a.discount ?? 0));
};
