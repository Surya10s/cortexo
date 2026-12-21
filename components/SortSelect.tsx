"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SORTS, type SortKey } from "@/lib/constants";

/** A short list on purpose: with a small range, these are the only orders parents need. */
const SHOWN: SortKey[] = ["popular", "bestselling", "new", "price_asc", "price_desc"];
const LABEL: Partial<Record<SortKey, string>> = { popular: "Recommended", bestselling: "Bestsellers" };

export default function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const path = usePathname();
  const sp = useSearchParams();
  return (
    <label className="flex items-center gap-2 text-sm text-ink-soft">
      <span className="hidden sm:inline">Sort by</span>
      <select value={value} aria-label="Sort products"
        onChange={(e) => {
          const p = new URLSearchParams(sp.toString());
          p.delete("page");
          if (e.target.value === "popular") p.delete("sort"); else p.set("sort", e.target.value);
          const s = p.toString();
          router.push(s ? `${path}?${s}` : path);
        }}
        className="h-11 rounded-full border-2 border-primary/25 bg-surface px-4 text-sm font-semibold text-primary outline-none focus:border-primary">
        {[...SHOWN, ...(SHOWN.includes(value as SortKey) ? [] : [value as SortKey])].map((k) => <option key={k} value={k}>{LABEL[k] ?? SORTS[k]}</option>)}
      </select>
    </label>
  );
}
