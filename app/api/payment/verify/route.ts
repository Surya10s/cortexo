import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySchema } from "@/lib/validators";
import { verifyPaymentSignature, fetchRazorpayPayment } from "@/lib/razorpay";
import { markOrderPaid } from "@/lib/orders";
import { checkPayment } from "@/lib/paymentCheck";
import { PAID_STATUSES } from "@/lib/constants";
import { sendPurchaseToMeta } from "@/lib/metaCapi";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { apiError, apiFromException, tooLarge } from "@/lib/api";

export async function POST(req: Request) {
  if (!(await rateLimit(`verify:${clientIp(req.headers)}`, 30, 10 * 60 * 1000))) {
    return apiError("Too many requests", 429);
  }
  if (tooLarge(req, 5_000)) return apiError("Request is too large.", 413);
  const parsed = verifySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError("Invalid request", 400);
  const { razorpay_order_id: oid, razorpay_payment_id: pid, razorpay_signature: sig } = parsed.data;

  if (!verifyPaymentSignature(oid, pid, sig)) {
    return apiError("Signature verification failed", 400);
  }
  try {
    const existing = await prisma.order.findUnique({
      where: { razorpayOrderId: oid },
      select: { id: true, total: true, status: true },
    });
    if (!existing) return apiError("Order not found", 404);

    // A valid signature proves the payment belongs to the Razorpay order, but does not
    // prove it was captured or that the captured amount matches our server-side total.
    const payment = await fetchRazorpayPayment(pid);
    const check = checkPayment(payment, oid, existing.total);
    if (!check.ok) return apiError(check.error, check.status);

    await markOrderPaid(oid, pid, check.amount);
    const latest = await prisma.order.findUnique({ where: { id: existing.id }, select: { status: true } });
    if (!latest || !(PAID_STATUSES as readonly string[]).includes(latest.status)) {
      return apiError("Payment received but order needs attention. Please contact support.", 409);
    }
    sendPurchaseToMeta(existing.id, req.headers);
    return NextResponse.json({ ok: true, orderId: existing.id });
  } catch (e) {
    // The webhook is the backup path and will retry; a 5xx makes the client show the pending page.
    return apiFromException("verify.failed", e, { razorpayOrderId: oid });
  }
}
