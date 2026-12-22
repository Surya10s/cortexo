import type { Config } from "tailwindcss";
import { tailwindColors } from "./theme/theme.config";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: tailwindColors,
      fontFamily: {
        heading: ["var(--font-heading)", "Figtree Rupee", "ui-rounded", "Arial", "sans-serif"],
        body: ["var(--font-body)", "Figtree Rupee", "system-ui", "Arial", "sans-serif"],
        sans: ["var(--font-body)", "Figtree Rupee", "system-ui", "Arial", "sans-serif"],
      },
      // Headings use "extrabold"; with Outfit, 700 reads strong without looking heavy.
      fontWeight: { extrabold: "700" },
      // Soft, rounded corners for a playful feel. Every `rounded-3xl` / `rounded-4xl` follows.
      borderRadius: { "3xl": "1.5rem", "4xl": "2rem" },
      boxShadow: {
        soft: "0 1px 2px rgb(var(--color-ink) / .05), 0 6px 16px -8px rgb(var(--color-ink) / .12)",
        lift: "0 2px 4px rgb(var(--color-ink) / .05), 0 18px 40px -14px rgb(var(--color-ink) / .25)",
        candy: "0 4px 0 rgb(var(--color-ink) / .22)",
      },
    },
  },
  plugins: [],
} satisfies Config;
