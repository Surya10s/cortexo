import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { markOrderPaid, markOrderFailed } from "@/lib/orders";
import { logError } from "@/lib/logger";
import { maintenanceInBackground } from "@/lib/maintenance";
import { handleRefundWebhook } from "@/lib/refunds";

export const runtime = "nodejs";

const amt = (v: unknown) => (Number.isFinite(Number(v)) && v !== null && v !== undefined ? Number(v) : undefined);

export async function POST(req: Request) {
  const raw = await req.text(); // raw body required for signature check
  const sig = req.headers.get("x-razorpay-signature");
  if (!sig || !verifyWebhookSignature(raw, sig)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  type Entity = { id?: string; order_id?: string; amount?: unknown };
  type RefundEntity = { id?: string; payment_id?: string; amount?: unknown; status?: string; receipt?: string };
  let event: { event?: string; payload?: { payment?: { entity?: Entity }; order?: { entity?: Entity }; refund?: { entity?: RefundEntity } } };
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: "Bad JSON" }, { status: 400 }); }

  const payment = event?.payload?.payment?.entity;
  try {
    // "order.paid" covers accounts using manual capture; "payment.captured" covers auto-capture.
    const paidPayment = event?.payload?.payment?.entity;
    const paidOrder = event?.payload?.order?.entity;
    if (event.event === "payment.captured" && payment?.order_id && payment.id) {
      await markOrderPaid(payment.order_id, payment.id, amt(payment.amount));
    } else if (event.event === "order.paid" && paidOrder?.id && paidPayment?.id) {
      await markOrderPaid(paidOrder.id, paidPayment.id, amt(paidPayment.amount));
    } else if (event.event === "payment.failed" && payment?.order_id) {
      await markOrderFailed(payment.order_id);
    } else if ((event.event === "refund.created" || event.event === "refund.processed" || event.event === "refund.failed") && event.payload?.refund?.entity?.id) {
      // Keeps refund status current, and records refunds made directly in the Razorpay dashboard.
      const r = event.payload.refund.entity;
      await handleRefundWebhook({ id: r.id!, amount: r.amount, status: r.status, receipt: r.receipt, payment_id: r.payment_id });
    }
  } catch (e) {
    logError("webhook.failed", e, { event: event?.event });
    return NextResponse.json({ error: "Processing failed" }, { status: 500 }); // Razorpay will retry
  }
  maintenanceInBackground();
  return NextResponse.json({ ok: true });
}
