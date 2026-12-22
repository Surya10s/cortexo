import { existsSync } from "node:fs";

const isProd = process.env.NODE_ENV === "production";

// CSP: Razorpay Checkout needs its script, an iframe and a few API hosts.
// 'unsafe-inline' for scripts is required by Next's inline bootstrap unless you add nonces;
// 'unsafe-eval' is only needed by the dev server.
// Marketing tags run only on the live site: not in development, and not on Vercel preview deployments.
// These IDs are public (every visitor's browser sees them). Set the variable to an empty string to switch one off.
const live = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : isProd;
const GTM_ID = live ? (process.env.NEXT_PUBLIC_GTM_ID ?? "GTM-5DSC4FDB").trim() : "";
const META_PIXEL_ID = live ? (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "4562034634126146").trim() : "";
// The policy below must allow whatever is switched on here, otherwise browsers silently block the tags.
const tagScripts = [GTM_ID && "https://www.googletagmanager.com", META_PIXEL_ID && "https://connect.facebook.net"].filter(Boolean).join(" ");
const tagConnect = [
  GTM_ID && "https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://*.g.doubleclick.net https://www.google.com",
  META_PIXEL_ID && "https://www.facebook.com https://connect.facebook.net",
].filter(Boolean).join(" ");
const tagFrames = [GTM_ID && "https://www.googletagmanager.com", META_PIXEL_ID && "https://www.facebook.com"].filter(Boolean).join(" ");

// Photos you drop into public/banners under these exact names are picked up by the next build (lib/banners.ts). No code change needed.
const SITE_PHOTOS = ["hero.jpg", "hero-mobile.jpg", "founder.jpg"].filter((f) => existsSync(`public/banners/${f}`)).join(",");

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${isProd ? "" : "'unsafe-eval'"} https://checkout.razorpay.com ${tagScripts}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  `connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com https://checkout.razorpay.com ${tagConnect}`,
  // youtube-nocookie: product videos are embedded only after the shopper clicks play (components/ProductVideo.tsx).
  `frame-src https://api.razorpay.com https://checkout.razorpay.com https://www.youtube-nocookie.com ${tagFrames}`,
  "media-src 'self' https:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Payment and bank pages may open as pop-ups; everything else is kept apart from this site's windows.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  ...(isProd
    ? [
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        { key: "Content-Security-Policy", value: csp },
      ]
    : []),
];

/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  poweredByHeader: false,
  env: { NEXT_PUBLIC_GTM_ID: GTM_ID, NEXT_PUBLIC_META_PIXEL_ID: META_PIXEL_ID, NEXT_PUBLIC_SITE_PHOTOS: SITE_PHOTOS, NEXT_PUBLIC_OWNER_NOTES: live ? "" : "1" },
  // Put titles, descriptions and canonicals in <head> for every visitor, not only for the bots Next recognises.
  htmlLimitedBots: /.*/,
  // Resizes the photos in /public (lib/image.ts). Cloudinary photos are resized by Cloudinary instead.
  images: {
    localPatterns: [{ pathname: "/products/**", search: "" }, { pathname: "/banners/**", search: "" }],
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  async redirects() {
    // Old links like /info/returns: the policies are sections of one page now.
    const old = { about: "about", contact: "contact", shipping: "shipping", returns: "returns", "shipping-returns": "shipping", privacy: "privacy", terms: "terms" };
    return Object.entries(old).map(([from, to]) => ({ source: `/info/${from}`, destination: `/info#${to}`, permanent: true }));
  },
  // lucide-react exports hundreds of icons; this keeps only the ones actually imported out of the client bundle.
  experimental: { optimizePackageImports: ["lucide-react"] },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Order and admin pages must never be cached or indexed.
      { source: "/order/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex" }] },
      // Images in /public: cache a day in browsers and CDNs, refresh in the background. Matched by file type on purpose:
      // product PAGES also live under /products/, and must never be kept for a day (old prices, sold-out stock).
      ...["payment", "banners", "products", "brand"].map((dir) => ({
        source: `/${dir}/:file(.+\\.(?:jpe?g|png|webp|avif|gif|svg))`,
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      })),
      { source: "/o/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/r/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/admin/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};
