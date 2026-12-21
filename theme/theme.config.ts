/**
 * ============================================================================
 *  THEME  -  the ONE file to edit when you want a new look.
 * ============================================================================
 *  Colors  : change the hex values below. Everything (storefront, admin, Razorpay
 *            checkout, emails, browser theme-color) follows automatically.
 *  Fonts   : see lib/fonts.tsx (next/font needs a static import, so fonts live there).
 *  Brand   : store name comes from NEXT_PUBLIC_STORE_NAME (fallback below).
 *
 *  Use in code (never hard-code a hex or a stone/black class again):
 *    Tailwind : bg-primary  text-primary  border-line  text-muted  bg-surface  font-heading ...
 *    CSS      : color: rgb(var(--color-primary));   background: rgb(var(--color-primary) / .1);
 *
 *  Only `primary`, `secondary`, `ink`, `canvas`, `surface`, `success`, `danger`,
 *  `warning` are required. Shades such as primaryDark / primarySoft are derived
 *  automatically; set them under `overrides` only if you want to pin one.
 * ============================================================================
 */

export const brand = {
  name: process.env.NEXT_PUBLIC_STORE_NAME?.trim() || "Littel Leap",
  description: "Thoughtfully chosen educational toys, Montessori and STEM learning toys that help children learn through play.",
} as const;

/**
 * Core palette (edit these). "Curated toy boutique": deep burgundy leads (headings, buttons, brand), pastel pink and
 * warm cream backgrounds, dusty blue accent bands, soft green panels.
 * Readability (WCAG): burgundy on cream 10.5:1, white on burgundy 12.2:1, burgundy on pink 8.6:1,
 * white on blue 6.4:1, pink on blue 4.5:1 (large headings only), ink on green 12.9:1.
 */
const palette = {
  primary: "#70002A", // Burgundy - headings, buttons, links, brand
  secondary: "#455F8B", // Dusty blue - accent bands and secondary buttons (white text on it)
  ink: "#211A1C", // Main text
  canvas: "#F5EDE0", // Warm cream page background
  surface: "#FFFFFF", // Cards and content surfaces
  success: "#3D6B35", // "In stock" and confirmations (5.4:1 on cream)
  danger: "#B3261E",
  warning: "#E9B949",
  accent: "#F5CEDA", // Pastel pink - tags, highlights, pink sections (burgundy or ink text on it)
  // Soft panels (always with ink or burgundy text)
  mint: "#D5E5C5", // soft green
  sky: "#DDE4EF", // blue tint
  butter: "#FAE6EC", // light pink
  blush: "#F5CEDA", // pink
  lilac: "#EDE3F0",
  sun: "#F5CEDA", // pink, for badges and small highlight shapes
} as const;

/** Optional: pin any derived shade instead of letting it be calculated. */
const overrides: Partial<Record<DerivedKey, string>> = {
  onPrimary: "#FFFFFF",
  onSecondary: "#FFFFFF",
  muted: "#6B5F5F", // secondary text, 5.3:1 on cream
  inkSoft: "#4A3F41",
  line: "#E6DACB", // borders
  lineStrong: "#D4C4B0",
  secondaryDark: "#34496D", // small blue text, e.g. labels
  accentDark: "#70002A", // text on pink
  surfaceAlt: "#EFE4D3",
};

/* ------------------------------------------------------------------------- */
/*  Everything below is machinery. You normally never touch it.              */
/* ------------------------------------------------------------------------- */

type DerivedKey =
  | "primaryDark" | "primarySoft" | "primaryTint" | "accentSoft" | "accentDark"
  | "secondaryDark" | "secondarySoft"
  | "inkSoft" | "muted" | "subtle" | "line" | "lineStrong" | "surfaceAlt"
  | "onPrimary" | "onSecondary"
  | "successSoft" | "dangerSoft" | "warningSoft";

const HEX = /^#?([0-9a-f]{6})$/i;

function rgb(hex: string): [number, number, number] {
  const m = HEX.exec(hex.trim());
  if (!m) throw new Error(`theme.config: "${hex}" is not a 6-digit hex color (use e.g. #A3003F)`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const toHex = ([r, g, b]: number[]) =>
  "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();

/** Mix `a` toward `b` by t (0 = a, 1 = b). */
function mix(a: string, b: string, t: number): string {
  const x = rgb(a), y = rgb(b);
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
}

const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** White or near-black text, whichever reads better on `bg`. */
const readableOn = (bg: string) => (luminance(bg) > 0.45 ? palette.ink : "#FFFFFF");

const WHITE = "#FFFFFF";
const BLACK = "#000000";

const derived: Record<DerivedKey, string> = {
  primaryDark: mix(palette.primary, BLACK, 0.22),
  primarySoft: mix(palette.primary, WHITE, 0.95),
  primaryTint: mix(palette.primary, WHITE, 0.88),
  accentSoft: mix(palette.accent, WHITE, 0.9),
  accentDark: mix(palette.accent, BLACK, 0.2),
  secondaryDark: mix(palette.secondary, BLACK, 0.25),
  secondarySoft: mix(palette.secondary, WHITE, 0.92),
  inkSoft: mix(palette.ink, WHITE, 0.22), // secondary body text
  muted: mix(palette.ink, WHITE, 0.28), // captions, helper text
  subtle: mix(palette.ink, WHITE, 0.62), // placeholders, disabled
  line: mix(palette.ink, WHITE, 0.9), // borders / dividers
  lineStrong: mix(palette.ink, WHITE, 0.8), // input borders
  surfaceAlt: mix(palette.canvas, palette.ink, 0.03), // subtle fills
  onPrimary: readableOn(palette.primary),
  onSecondary: readableOn(palette.secondary),
  successSoft: mix(palette.success, WHITE, 0.9),
  dangerSoft: mix(palette.danger, WHITE, 0.94),
  warningSoft: mix(palette.warning, WHITE, 0.88),
};

/** Final color map: camelCase token -> hex. */
export const colors: Record<keyof typeof palette | DerivedKey, string> = {
  ...palette,
  ...derived,
  ...overrides,
};

/** camelCase -> kebab-case ("primaryDark" -> "primary-dark"). */
export const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());

/** Tailwind colors: every token becomes bg-/text-/border-/ring-<token> with opacity support (bg-primary/10). */
export const tailwindColors = Object.fromEntries(
  Object.keys(colors).map((k) => [kebab(k), `rgb(var(--color-${kebab(k)}) / <alpha-value>)`]),
);

/** `:root{--color-primary:163 0 63; ...}` - injected once in app/layout.tsx. */
export function themeCss(): string {
  const vars = Object.entries(colors)
    .map(([k, hex]) => `--color-${kebab(k)}:${rgb(hex).join(" ")};`)
    .join("");
  return `:root{${vars}}`;
}

/** Browser address-bar color + Razorpay modal accent. */
export const themeColor = colors.primary;