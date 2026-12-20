/** Pure refund rules (no database, no network) so they can be unit-tested. All amounts are in paise. */

export type RefundState = "CREATING" | "PENDING" | "PROCESSED" | "FAILED";
export type RefundLike = { amount: number; status: RefundState };

/** Refunds that are sent, on their way, or not yet confirmed all count; only FAILED ones give the money back. */
export function refundedSoFar(refunds: RefundLike[]): number {
  return refunds.reduce((sum, r) => (r.status === "FAILED" ? sum : sum + r.amount), 0);
}

export function refundableAmount(paid: number, refunds: RefundLike[]): number {
  return Math.max(0, paid - refundedSoFar(refunds));
}

/**
 * "250", "250.5", "₹1,250.50", " 99 " -> paise. Returns null for anything else (negative, 3+ decimals, letters, empty).
 */
export function rupeesToPaise(input: string): number | null {
  const s = input.replace(/[₹,\s]/g, "").replace(/^rs\.?/i, "");
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  return Number(whole) * 100 + Number((frac + "00").slice(0, 2));
}

/** Why a refund of `amount` cannot be made, or null when it can. */
export function refundProblem(amount: number | null, refundable: number): string | null {
  if (amount === null || !Number.isInteger(amount)) return "Enter the refund amount in rupees, e.g. 250 or 250.50.";
  if (amount < 100) return "The smallest refund is ₹1.";
  if (refundable <= 0) return "This payment has already been fully refunded.";
  if (amount > refundable) return "That is more than what is left to refund on this order.";
  return null;
}

/** Razorpay's refund status -> ours. Razorpay uses pending / processed / failed. */
export function mapRazorpayRefundStatus(status: unknown): RefundState {
  if (status === "processed") return "PROCESSED";
  if (status === "failed") return "FAILED";
  return "PENDING";
}

/** Statuses are only allowed to move forward, so an old webhook cannot undo a newer one. */
const RANK: Record<RefundState, number> = { CREATING: 0, PENDING: 1, PROCESSED: 2, FAILED: 2 };
export function canMoveRefund(from: RefundState, to: RefundState): boolean {
  return from === to || RANK[to] > RANK[from];
}
