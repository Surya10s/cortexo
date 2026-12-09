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
