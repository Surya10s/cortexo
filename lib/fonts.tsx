import { Syne, DM_Sans } from "next/font/google";

export const syne = Syne({ subsets: ["latin"], weight: ["600", "700", "800"], display: "swap", variable: "--font-syne" });
export const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", variable: "--font-dm" });
export const fontVars = `${syne.variable} ${dmSans.variable}`;