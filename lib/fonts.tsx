
/**
 * FONTS - change the text style of the whole site here.
 *
 * Uses system fonts to avoid Google Fonts network failures
 * during Vercel production builds.
 *
 * Tailwind variables:
 * font-heading -> var(--font-heading)
 * font-body    -> var(--font-body)
 */

export const headingFont = {
  variable: "--font-heading",
};

export const bodyFont = {
  variable: "--font-body",
};

export const fontVars = `${headingFont.variable} ${bodyFont.variable}`;
