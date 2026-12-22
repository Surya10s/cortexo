// SERVER ONLY. Optional second route for the Purchase event (Meta Conversions API), for shoppers whose browser blocks the Pixel.
// Off until META_CAPI_ACCESS_TOKEN is set. Meta counts the Pixel's and this one's event once, because both carry "order-<id>".
import { createHash } from "node:crypto";
import { prisma } from "./prisma";
import { siteUrl } from "./seo";
import { clientIp } from "./rateLimit";
import { afterResponse } from "./notifications";
import { logWarn } from "./logger";

const sha = (v: string) => createHash("sha256").update(v.trim().toLowerCase()).digest("hex");
const cookie = (h: Headers, name: string) => new RegExp(`(?:^|;\\s*)${name}=([^;]+)`).exec(h.get("cookie") ?? "")?.[1];

export const capiOn = () => Boolean(process.env.META_CAPI_ACCESS_TOKEN?.trim() && process.env.NEXT_PUBLIC_META_PIXEL_ID);

type PaidOrder = { id: string; email: string; phone: string; total: number; items: { productId: string; quantity: number }[] };

/** Email and phone leave the server only as SHA-256 hashes; Meta requires the browser name and address unhashed. */
export function purchasePayload(o: PaidOrder, h: Headers, now = Date.now()) {
  const fbp = cookie(h, "_fbp"), fbc = cookie(h, "_fbc"), ip = clientIp(h);
  return {
    data: [{
      event_name: "Purchase", event_time: Math.floor(now / 1000), event_id: `order-${o.id}`, action_source: "website",
      event_source_url: `${siteUrl()}/order/success`,
      user_data: {
        em: [sha(o.email)], ph: [sha(`91${o.phone}`)], client_user_agent: h.get("user-agent") ?? "",
        ...(ip !== "unknown" ? { client_ip_address: ip } : {}), ...(fbp ? { fbp } : {}), ...(fbc ? { fbc } : {}),
      },
      custom_data: {
        currency: "INR", value: Math.round(o.total) / 100, order_id: o.id, content_type: "product",
        contents: o.items.map((i) => ({ id: i.productId, quantity: i.quantity })),
      },
    }],
    ...(process.env.META_CAPI_TEST_CODE ? { test_event_code: process.env.META_CAPI_TEST_CODE } : {}),
  };
}

/** Call only after the payment is confirmed. Runs after the response and never throws. */
export function sendPurchaseToMeta(orderId: string, h: Headers) {
  if (!capiOn()) return;
  const headers = new Headers(h);
  afterResponse(async () => {
    const o = await prisma.order.findUnique({ where: { id: orderId }, select: { id: true, email: true, phone: true, total: true, items: { select: { productId: true, quantity: true } } } });
    if (!o) return;
    const r = await fetch(`https://graph.facebook.com/v25.0/${process.env.NEXT_PUBLIC_META_PIXEL_ID}/events`, {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.META_CAPI_ACCESS_TOKEN!.trim()}` },
      body: JSON.stringify(purchasePayload(o, headers)), signal: AbortSignal.timeout(8000), cache: "no-store",
    });
    if (!r.ok) logWarn("meta.capi_rejected", { orderId, status: r.status, reason: (await r.text()).slice(0, 300) });
  });
}
