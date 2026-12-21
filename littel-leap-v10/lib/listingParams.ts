import { SORTS, type SortKey } from "./constants";
import { ageGroupBySlug, isSkillSlug } from "./taxonomy";
import type { ListingFilters } from "./search";

export type RawParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const list = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []).flatMap((s) => s.split(",")).map((s) => s.trim()).filter(Boolean);
const rupeesToPaise = (v: string) => { const n = Number(v); return v !== "" && Number.isFinite(n) && n >= 0 && n <= 10_000_000 ? Math.round(n * 100) : undefined; };

/**
 * Turns untrusted query-string values into safe, validated filters. Unknown sort/age/skill/category values are dropped
 * (so junk URLs cannot create cache entries), page is capped, and prices are converted from rupees to paise.
 */
export function parseListingParams(sp: RawParams, validCategories?: Set<string>): ListingFilters {
  const sort = (Object.keys(SORTS) as SortKey[]).find((k) => k === first(sp.sort)) ?? "popular";
  const page = Math.min(500, Math.max(1, parseInt(first(sp.page), 10) || 1));
  const cat = first(sp.category);
  let min = rupeesToPaise(first(sp.min)), max = rupeesToPaise(first(sp.max));
  if (min !== undefined && max !== undefined && min > max) [min, max] = [max, min];
  const rating = Number(first(sp.rating));
  return {
    q: first(sp.q).trim().slice(0, 60) || undefined,
    category: cat && (!validCategories || validCategories.has(cat)) ? cat : undefined,
    age: ageGroupBySlug(first(sp.age)) ? first(sp.age) : undefined,
    skills: [...new Set(list(sp.skill).filter(isSkillSlug))].slice(0, 4),
    sort, page, min, max,
    inStock: first(sp.inStock) === "1",
    minRating: rating === 3 || rating === 4 ? rating : undefined,
  };
}

/** Rebuilds a query string from filters (prices back to rupees). `omit` removes one parameter (used by "x" chips). */
export function toQuery(f: Partial<ListingFilters>, over: { page?: number } = {}, omit?: { key: string; value?: string }): string {
  const p = new URLSearchParams();
  const add = (k: string, v?: string | number | boolean) => { if (v !== undefined && v !== "" && v !== false) p.append(k, String(v === true ? "1" : v)); };
  if (f.q) add("q", f.q);
  if (f.category) add("category", f.category);
  if (f.age) add("age", f.age);
  (f.skills ?? []).forEach((s) => { if (!(omit?.key === "skill" && omit.value === s)) p.append("skill", s); });
  if (f.sort && f.sort !== "popular") add("sort", f.sort);
  if (f.inStock) add("inStock", true);
  if (f.min !== undefined) add("min", f.min / 100);
  if (f.max !== undefined) add("max", f.max / 100);
  if (f.minRating) add("rating", f.minRating);
  if (omit && omit.key !== "skill") p.delete(omit.key === "price" ? "min" : omit.key);
  if (omit?.key === "price") p.delete("max");
  const page = over.page ?? f.page;
  if (page && page > 1) p.set("page", String(page));
  const s = p.toString();
  return s ? `?${s}` : "";
}
