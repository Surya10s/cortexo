"use client";
import { useEffect, useRef } from "react";
import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { GTM_ID, PIXEL_ID, analyticsOn, claimPurchase, initAnalytics, track, trackPageView, type TrackItem } from "@/lib/analytics";

/**
 * Loads Google Tag Manager and the Meta Pixel on the storefront (never in the admin). See lib/analytics.ts.
 * Scripts load after the page is interactive, so they do not hold up the first view.
 */
export default function Analytics() {
  const pathname = usePathname();
  const search = useSearchParams().toString();

  useEffect(() => { initAnalytics(); trackPageView(search ? `${pathname}?${search}` : pathname); }, [pathname, search]);

  if (!analyticsOn) return null;
  return (
    <>
      {GTM_ID && <Script id="gtm" src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`} strategy="afterInteractive" />}
      {PIXEL_ID && <Script id="meta-pixel" src="https://connect.facebook.net/en_US/fbevents.js" strategy="afterInteractive" />}
    </>
  );
}

/** Drop into a page to record one event when it is first shown (product view, confirmed purchase). */
export function TrackOnView({ event, items, value, orderId }: { event: "view_item" | "purchase"; items: TrackItem[]; value?: number; orderId?: string }) {
  // Read once: the event describes the page as it was first shown.
  const data = useRef({ event, items, value, orderId });
  useEffect(() => {
    const d = data.current;
    // The short delay lets the page's own PageView go first, and drops the event if the visitor leaves at once.
    const t = window.setTimeout(() => {
      if (d.event === "purchase" && !(d.orderId && claimPurchase(d.orderId))) return;
      track(d.event, { items: d.items, value: d.value, orderId: d.orderId });
    }, 300);
    return () => window.clearTimeout(t);
  }, []);
  return null;
}
