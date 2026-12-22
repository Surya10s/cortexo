/**
 * Marketing tags: Google Tag Manager (which carries your GA4 tag) and the Meta (Facebook/Instagram) Pixel.
 *
 * The IDs live in one place, next.config.mjs, together with the Content-Security-Policy that must allow them. They are
 * empty (= everything here is off) in development and on Vercel preview deployments, so tests never reach your reports.
 *
 * Google: shop events are pushed to GTM's dataLayer in GA4's e-commerce format. GTM needs one GA4 event tag to forward them.
 * Meta:   events go straight to the Pixel. Do not add a second Pixel inside GTM, or everything is counted twice.
 *
 * Product IDs are the same as in the product feed (/feeds/products.xml), so ads can match visitors to products.
 */

export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "";
export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || "";
export const analyticsOn = Boolean(GTM_ID || PIXEL_ID);

export type TrackItem = { id: string; name?: string; price?: number /* paise */; quantity?: number };
export type ShopEvent = "view_item" | "add_to_cart" | "begin_checkout" | "purchase";

const META_NAME: Record<ShopEvent, string> = {
  view_item: "ViewContent",
  add_to_cart: "AddToCart",
  begin_checkout: "InitiateCheckout",
  purchase: "Purchase",
};

type Fbq = ((...a: unknown[]) => void) & {
  callMethod?: (...a: unknown[]) => void; queue: unknown[][]; push?: unknown; loaded?: boolean; version?: string; disablePushState?: boolean;
};
type W = Window & { dataLayer?: unknown[]; fbq?: Fbq; _fbq?: Fbq };
const rupees = (paise: number) => Math.round(paise) / 100;

/**
 * Creates both queues before the vendor scripts arrive, so an early event waits in line instead of being lost.
 * Safe to call many times.
 */
export function initAnalytics() {
  if (typeof window === "undefined") return;
  const w = window as W;
  if (GTM_ID && !w.dataLayer) w.dataLayer = [{ "gtm.start": Date.now(), event: "gtm.js" }];
  if (PIXEL_ID && !w.fbq) {
    const n = function (...args: unknown[]) {
      if (n.callMethod) n.callMethod(...args); else n.queue.push(args);
    } as Fbq;
    n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
    // The Pixel also sends its own PageView on every history change. We send exactly one per page ourselves (trackPageView).
    n.disablePushState = true;
    w.fbq = n; w._fbq = n;
    n("init", PIXEL_ID);
  }
}

/** Sends one shop event to GTM and the Pixel. Never throws: tracking must not be able to break the shop. */
export function track(event: ShopEvent, data: { items: TrackItem[]; value?: number /* paise */; orderId?: string }) {
  if (typeof window === "undefined" || !analyticsOn) return;
  initAnalytics();
  const w = window as W;
  const value = data.value ?? data.items.reduce((s, i) => s + (i.price ?? 0) * (i.quantity ?? 1), 0);
  try {
    if (GTM_ID) {
      w.dataLayer?.push({ ecommerce: null }); // clears the previous event's products
      w.dataLayer?.push({
        event,
        ecommerce: {
          currency: "INR",
          ...(value ? { value: rupees(value) } : {}),
          ...(data.orderId ? { transaction_id: data.orderId } : {}),
          items: data.items.map((i) => ({
            item_id: i.id,
            ...(i.name ? { item_name: i.name } : {}),
            ...(i.price !== undefined ? { price: rupees(i.price) } : {}),
            quantity: i.quantity ?? 1,
          })),
        },
      });
    }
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
      // A server-side (Conversions API) Purchase sent later must use this same event ID, so Meta counts it once.
      ...(data.orderId ? [{ eventID: `order-${data.orderId}` }] : []),
    );
  } catch {}
}

let lastPage = "";
/** One Meta PageView per page address. (GA4 counts page changes itself, through GTM.) */
export function trackPageView(page: string) {
  if (typeof window === "undefined" || !PIXEL_ID || page === lastPage) return;
  lastPage = page;
  initAnalytics();
  try { (window as W).fbq?.("track", "PageView"); } catch {}
}

const PENDING = "ll-purchase:";
/** Checkout remembers the order it started, so only the browser that bought it reports the purchase, and only once. */
export function expectPurchase(orderId: string) {
  try { localStorage.setItem(PENDING + orderId, "1"); } catch {}
}
export function claimPurchase(orderId: string): boolean {
  try {
    if (!localStorage.getItem(PENDING + orderId)) return false;
    localStorage.removeItem(PENDING + orderId);
    return true;
  } catch { return false; }
}
