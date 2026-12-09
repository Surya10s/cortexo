import type { Metadata } from "next";
import "./globals.css";
import { fontVars } from "@/lib/fonts";

// Root layout: only <html>/<body>. The storefront chrome (navbar, footer, cart) lives in app/(shop)/layout.tsx
// and the admin shell lives in app/admin/(panel)/layout.tsx, so each area looks and behaves on its own.
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Shop", template: "%s | Shop" },
  description: "A small online shop",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="" />
      </head>
      <body suppressHydrationWarning className={`min-h-screen ${fontVars}`}>{children}</body>
    </html>
  );
}
