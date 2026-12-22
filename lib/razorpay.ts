import Razorpay from "razorpay";
import { withTimeout } from "./async";
import { AppError } from "./errors";

export { hmacHex, safeEqual, verifyPaymentSignature, verifyWebhookSignature } from "./signatures";

let client: Razorpay | null = null;

/** Created lazily so a missing key breaks only payment calls, not the build or unrelated pages. */
function getRazorpay(): Razorpay {
  if (!client) {
    const key_id = process.env.RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZORPAY_KEY_SECRET;
    if (!key_id || !key_secret) throw new AppError("Payments are not configured.", "UNAVAILABLE", 503);
    client = new Razorpay({ key_id, key_secret });
  }
  return client;
}

/** Create a Razorpay order; gives up after 15s so a gateway outage cannot hang checkout. */
export function createRazorpayOrder(amount: number, receipt: string) {
  return withTimeout(getRazorpay().orders.create({ amount, currency: "INR", receipt }), 15_000, "Razorpay order creation");
}

/** Fetch a payment from Razorpay's API; never trust browser-supplied payment status or amount. */
export function fetchRazorpayPayment(paymentId: string) {
  return withTimeout(getRazorpay().payments.fetch(paymentId), 10_000, "Razorpay payment verification");
}

/** Every payment attempt Razorpay has for one of our orders. Used to find payments whose webhook was missed. */
export async function fetchRazorpayOrderPayments(razorpayOrderId: string) {
  const r = await withTimeout(getRazorpay().orders.fetchPayments(razorpayOrderId), 10_000, "Razorpay order lookup");
  return r.items ?? [];
}

/**
 * Refund part or all of a captured payment. `receipt` is our Refund row id: it lets us find this refund again
 * if the response is lost (timeout), instead of sending a second one. Razorpay itself rejects refunds above
 * what is left on the payment, so money can never be over-refunded.
 */
export function createRazorpayRefund(paymentId: string, amount: number, receipt: string, notes: Record<string, string>) {
  return withTimeout(getRazorpay().payments.refund(paymentId, { amount, speed: "normal", receipt, notes }), 20_000, "Razorpay refund");
}

/** Refunds Razorpay has for a payment (newest first, up to 100). Used to reconcile after a timeout. */
export async function listRazorpayRefunds(paymentId: string) {
  const r = await withTimeout(getRazorpay().payments.fetchMultipleRefund(paymentId, { count: 100 }), 10_000, "Razorpay refund lookup");
  return r.items ?? [];
}
