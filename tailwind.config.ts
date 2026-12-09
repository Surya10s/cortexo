import type { Config } from "tailwindcss";
import { tailwindColors } from "./theme/theme.config";

// Colors come from theme/theme.config.ts (CSS variables); fonts from lib/fonts.tsx. Do not hard-code either here.
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: tailwindColors,
      fontFamily: {
        heading: ["var(--font-heading)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
