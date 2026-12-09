
import type { Config } from "tailwindcss";
import { tailwindColors } from "./theme/theme.config";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: tailwindColors,
      fontFamily: {
        heading: [
          "Arial",
          "Helvetica",
          "sans-serif",
        ],
        body: [
          "Arial",
          "Helvetica",
          "sans-serif",
        ],
        sans: [
          "Arial",
          "Helvetica",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
} satisfies Config;
