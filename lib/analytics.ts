/**
 * Shop analytics for Google Analytics 4 and the Meta (Facebook/Instagram) Pixel.
 *
 * Both are OFF until you set their IDs in your hosting environment:
 *   NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX          (Google Analytics > Admin > Data streams > your web stream)
 *   NEXT_PUBLIC_META_PIXEL_ID=123456789012345 (Meta Events Manager > Data sources > your pixel)
 *
 * Product IDs sent here are the same IDs used in the product feed (/feeds/products.xml), so Google and Meta
 * can match what people viewed or bought to your catalogue (needed for retargeting ads).
 */

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() || "";
export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || "";
export const analyticsOn = Boolean(GA_ID || PIXEL_ID);

export type TrackItem = { id: string; name?: string; price?: number /* paise */; quantity?: number };
type ShopEvent = "view_item" | "add_to_cart" | "begin_checkout" | "purchase";

const META_NAME: Record<ShopEvent, string> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  purchase: "Purchase",
};

type W = Window & { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };
const rupees = (paise: number) => Math.round(paise) / 100;

/** Sends one shop event to whichever of GA4 / Meta Pixel is set up. Never throws. */
export function track(event: ShopEvent, data: { items: TrackItem[]; value?: number /* paise */; orderId?: string }) {
  if (typeof window === "undefined" || !analyticsOn) return;
  const w = window as W;
  const value = data.value ?? data.items.reduce((s, i) => s + (i.price ?? 0) * (i.quantity ?? 1), 0);
  try {
    w.gtag?.("event", event, {
      currency: "INR",
      ...(value ? { value: rupees(value) } : {}),
      ...(data.orderId ? { transaction_id: data.orderId } : {}),
      items: data.items.map((i) => ({
        item_id: i.id,
        ...(i.name ? { item_name: i.name } : {}),
        ...(i.price !== undefined ? { price: rupees(i.price) } : {}),
        quantity: i.quantity ?? 1,
      })),
    });
  } catch {}
  try {
    w.fbq?.(
      "track",
      META_NAME[event],
      {
        content_type: "product",
        content_ids: data.items.map((i) => i.id),
        contents: data.items.map((i) => ({ id: i.id, quantity: i.quantity ?? 1 })),
        num_items: data.items.reduce((s, i) => s + (i.quantity ?? 1), 0),
        currency: "INR",
        ...(value ? { value: rupees(value) } : {}),
      },
      data.orderId ? { eventID: `order-${data.orderId}` } : undefined,
    );
  } catch {}
}

/** Meta needs a PageView on every client-side page change (GA4 tracks these itself). */
export function trackPageView() {
  if (typeof window === "undefined") return;
  try { (window as W).fbq?.("track", "PageView"); } catch {}
}
