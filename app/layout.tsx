import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVars } from "@/lib/fonts";
import { siteUrl } from "@/lib/seo";
import { brand, themeColor, themeCss } from "@/theme/theme.config";

// Root layout: only <html>/<body>. The storefront chrome and the marketing tags live in app/(shop)/layout.tsx, and the admin
// shell in app/admin/(panel)/layout.tsx, so tracking never runs in the admin.

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: brand.name, template: `%s | ${brand.name}` },
  description: brand.description,
  applicationName: brand.name,

  openGraph: {
    type: "website",
    siteName: brand.name,
    locale: "en_IN",
  },

  twitter: {
    card: "summary_large_image",
  },

  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : {}),
    other: {
      ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
        : {}),
      ...(process.env.NEXT_PUBLIC_META_DOMAIN_VERIFICATION
        ? {
            "facebook-domain-verification":
              process.env.NEXT_PUBLIC_META_DOMAIN_VERIFICATION,
          }
        : {}),
    },
  },
};

export const viewport: Viewport = { themeColor };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          rel="preconnect"
          href="https://res.cloudinary.com"
          crossOrigin=""
        />

        {/* Theme configuration */}
        <style
          id="theme-vars"
          dangerouslySetInnerHTML={{ __html: themeCss() }}
        />
      </head>

      <body
        suppressHydrationWarning
        className={`min-h-screen ${fontVars}`}
      >
        {children}
      </body>
    </html>
  );
}
