import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVars } from "@/lib/fonts";
import { brand, themeColor, themeCss } from "@/theme/theme.config";

// Root layout: only <html>/<body>. The storefront chrome (navbar, footer, cart) lives in app/(shop)/layout.tsx
// and the admin shell lives in app/admin/(panel)/layout.tsx, so each area looks and behaves on its own.
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: brand.name, template: `%s | ${brand.name}` },
  description: brand.description,
  applicationName: brand.name,
  // Preview image comes from app/opengraph-image.png and icons from app/icon.svg / apple-icon.png (scripts/build-logo.py).
  openGraph: { type: "website", siteName: brand.name, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  // Ownership checks for Google Search Console, Bing Webmaster Tools and Meta (set in your hosting environment).
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : {}),
    other: {
      ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : {}),
      ...(process.env.NEXT_PUBLIC_META_DOMAIN_VERIFICATION ? { "facebook-domain-verification": process.env.NEXT_PUBLIC_META_DOMAIN_VERIFICATION } : {}),
    },
  },
};

export const viewport: Viewport = { themeColor };
export const dynamic = 'force-dynamic';
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="" />
        {/* Theme colors from theme/theme.config.ts, rendered server-side so there is no flash of unstyled color. */}
        <style id="theme-vars" dangerouslySetInnerHTML={{ __html: themeCss() }} />
      </head>
      <body suppressHydrationWarning className={`min-h-screen ${fontVars}`}>{children}</body>
    </html>
  );
}
