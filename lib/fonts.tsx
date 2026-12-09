/**
 * FONTS - change the text style of the whole site here.
 *
 * 1. Swap the imports below for any Google font (https://fonts.google.com),
 *    e.g.  import { Playfair_Display, Inter } from "next/font/google";
 * 2. Keep `variable` names exactly as they are: Tailwind maps
 *      font-heading -> var(--font-heading)     (titles, brand, big numbers)
 *      font-body    -> var(--font-body)        (everything else; also the default `font-sans`)
 *
 * Use in code:  className="font-heading"  /  className="font-body"
 * next/font requires static literals, which is why this is the one place not driven by theme.config.ts.
 */
import { Syne, DM_Sans } from "next/font/google";

export const headingFont = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--font-heading",
});

export const bodyFont = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-body",
});

export const fontVars = `${headingFont.variable} ${bodyFont.variable}`;
