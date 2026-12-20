"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SORTS } from "@/lib/constants";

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
        className="h-11 rounded-full border border-line-strong bg-surface px-4 text-sm font-semibold text-ink outline-none focus:border-primary">
        {Object.entries(SORTS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
      </select>
    </label>
  );
}
