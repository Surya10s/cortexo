import crypto from "crypto";

export function hmacHex(data: string, secret: string) {
  return crypto.createHmac("sha256", secret).update(data).digest("hex");
}
export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  return safeEqual(hmacHex(`${orderId}|${paymentId}`, secret), signature);
}
export function verifyWebhookSignature(rawBody: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    console.error("RAZORPAY_WEBHOOK_SECRET is not set - rejecting webhook");
    return false;
  }
  return safeEqual(hmacHex(rawBody, secret), signature);
}
