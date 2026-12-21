"use client";
import { useEffect, useRef } from "react";
import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { GA_ID, PIXEL_ID, track, trackPageView, type TrackItem } from "@/lib/analytics";

/**
 * Loads Google Analytics 4 and/or the Meta Pixel, only when their IDs are set (see lib/analytics.ts).
 * Scripts load after the page is interactive, so they never slow down the first view.
 */
export default function Analytics() {
  const pathname = usePathname();
  const search = useSearchParams();
  const first = useRef(true);

  // Meta: one PageView per client-side navigation (the first one is sent by the base code below).
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    trackPageView();
  }, [pathname, search]);

  if (!GA_ID && !PIXEL_ID) return null;
  return (
    <>
      {GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', ${JSON.stringify(GA_ID)});
          `}</Script>
        </>
      )}
      {PIXEL_ID && (
        <Script id="meta-pixel" strategy="afterInteractive">{`
          !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
          n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
          document,'script','https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', ${JSON.stringify(PIXEL_ID)});
          fbq('track', 'PageView');
        `}</Script>
      )}
    </>
  );
}

/** Drop into a page to record one event when it is first shown (product view, purchase). */
export function TrackOnView({ event, items, value, orderId, onceKey }: {
  event: "view_item" | "purchase"; items: TrackItem[]; value?: number; orderId?: string;
  /** If set, the event is sent only once per browser for this key (e.g. a purchase reloaded later). */
  onceKey?: string;
}) {
  // Read once: the event describes the page as it was first shown.
  const data = useRef({ event, items, value, orderId, onceKey });
  useEffect(() => {
    const d = data.current;
    // Give the analytics scripts a moment to load on a first visit.
    const t = window.setTimeout(() => {
      if (d.onceKey) {
        try {
          const k = `ll-tracked:${d.onceKey}`;
          if (localStorage.getItem(k)) return;
          localStorage.setItem(k, "1");
        } catch {}
      }
      track(d.event, { items: d.items, value: d.value, orderId: d.orderId });
    }, 600);
    return () => window.clearTimeout(t);
  }, []);
  return null;
}
