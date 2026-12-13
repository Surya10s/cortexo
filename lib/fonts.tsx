import localFont from "next/font/local";

/**
 * FONTS - self-hosted (no Google Fonts request, no build-time network call, no layout shift).
 * Heading: Fredoka (rounded, playful).  Body: Nunito (friendly, very readable).  Both are SIL OFL licensed.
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
  src: "../app/fonts/nunito-latin-wght-normal.woff2",
  weight: "200 1000",
  variable: "--font-body",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const fontVars = `${headingFont.variable} ${bodyFont.variable}`;
