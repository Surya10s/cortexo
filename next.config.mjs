const isProd = process.env.NODE_ENV === "production";

// CSP: Razorpay Checkout needs its script, an iframe and a few API hosts.
// 'unsafe-inline' for scripts is required by Next's inline bootstrap unless you add nonces;
// 'unsafe-eval' is only needed by the dev server.
// Analytics hosts are allowed only when their IDs are set (lib/analytics.ts).
const ga = Boolean(process.env.NEXT_PUBLIC_GA_ID?.trim());
const pixel = Boolean(process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim());
const analyticsScripts = [ga && "https://www.googletagmanager.com", pixel && "https://connect.facebook.net"].filter(Boolean).join(" ");
const analyticsConnect = [
  ga && "https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com",
  pixel && "https://www.facebook.com https://connect.facebook.net",
].filter(Boolean).join(" ");

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${isProd ? "" : "'unsafe-eval'"} https://checkout.razorpay.com ${analyticsScripts}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  `connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com https://checkout.razorpay.com ${analyticsConnect}`,
  // youtube-nocookie: product videos are embedded only after the shopper clicks play (components/ProductVideo.tsx).
  "frame-src https://api.razorpay.com https://checkout.razorpay.com https://www.youtube-nocookie.com",
  "media-src 'self' https:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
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
  // lucide-react exports hundreds of icons; this keeps only the ones actually imported out of the client bundle.
  experimental: { optimizePackageImports: ["lucide-react"] },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Order and admin pages must never be cached or indexed.
      { source: "/order/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex" }] },
      // Logos / payment icons / banners / local product photos: cache a day in browsers and CDNs, revalidate in the background.
      ...["payment", "payment-icons", "banners", "products"].map((dir) => ({
        source: `/${dir}/:file*`,
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      })),
      { source: "/o/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/r/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/admin/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
};
