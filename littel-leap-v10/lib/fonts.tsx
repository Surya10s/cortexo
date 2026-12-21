import localFont from "next/font/local";

/**
 * FONTS - self-hosted (no Google Fonts request, no build-time network call, no layout shift).
 * Heading: Fredoka (chunky, rounded, playful).  Body: DM Sans (clean, very readable).  Both are SIL OFL licensed
 * (licences in app/fonts). The Rupee sign comes from the small "Figtree Rupee" fallback in globals.css.
 * Tailwind: font-heading -> var(--font-heading), font-body -> var(--font-body).
 */
export const headingFont = localFont({
  src: "../app/fonts/fredoka-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--font-heading",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const bodyFont = localFont({
  src: "../app/fonts/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000",
  variable: "--font-body",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const fontVars = `${headingFont.variable} ${bodyFont.variable}`;
