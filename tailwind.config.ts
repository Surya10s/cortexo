import type { Config } from "tailwindcss";
import { tailwindColors } from "./theme/theme.config";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: tailwindColors,
      fontFamily: {
        heading: ["var(--font-heading)", "ui-rounded", "Arial", "sans-serif"],
        body: ["var(--font-body)", "Figtree Rupee", "system-ui", "Arial", "sans-serif"],
        sans: ["var(--font-body)", "Figtree Rupee", "system-ui", "Arial", "sans-serif"],
      },
      // Slightly calmer corners than the old 1.5rem / 2rem. Every `rounded-3xl` / `rounded-4xl` follows.
      borderRadius: { "3xl": "1rem", "4xl": "1.25rem" },
      boxShadow: {
        soft: "0 1px 2px rgb(var(--color-ink) / .05), 0 6px 16px -8px rgb(var(--color-ink) / .12)",
        lift: "0 2px 4px rgb(var(--color-ink) / .05), 0 18px 40px -14px rgb(var(--color-ink) / .25)",
        candy: "0 4px 0 rgb(var(--color-ink) / .22)",
      },
    },
  },
  plugins: [],
} satisfies Config;
