import type { Prisma } from "@prisma/client";
import { SKILLS, AGE_GROUPS, ageGroupBySlug, ageGroupWhere, isSkillSlug } from "./taxonomy";
import type { SortKey } from "./constants";

export const SEARCH_STOPWORDS = new Set(["for", "the", "a", "an", "and", "with", "of", "to", "toy", "toys", "kid", "kids", "child", "children", "old", "year", "years", "yr", "yrs", "yo", "best", "good"]);

/** Splits free text into at most 5 meaningful lower-case words. */
export function tokenize(q: string): string[] {
  return q.toLowerCase().split(/[^a-z0-9+]+/).filter((t) => t.length > 0 && !SEARCH_STOPWORDS.has(t)).slice(0, 5);
}

/** "toys for 3 year old" -> 36 months. Returns the age in months or null. */
export function ageFromQuery(q: string): number | null {
  const m = /\b(\d{1,2})\s*(?:\+|-?\s*(?:yr|yrs|year|years|yo)\b)/i.exec(q);
  if (!m) return null;
  const years = Number(m[1]);
  return years >= 0 && years <= 17 ? years * 12 : null;
}

export type ListingFilters = {
  q?: string; category?: string; age?: string; skills?: string[]; sort: SortKey; page: number;
  inStock?: boolean; min?: number; max?: number; minRating?: number;
};

export function buildWhere(f: ListingFilters): Prisma.ProductWhereInput {
  const and: Prisma.ProductWhereInput[] = [{ isActive: true }];
  if (f.category) and.push({ category: { slug: f.category, isActive: true } });
  const g = ageGroupBySlug(f.age);
  if (g) and.push(ageGroupWhere(g) as Prisma.ProductWhereInput);
  const skills = (f.skills ?? []).filter(isSkillSlug);
  if (skills.length) and.push({ skills: { hasSome: skills } });
  if (f.inStock) and.push({ stock: { gt: 0 } });
  if (f.min !== undefined || f.max !== undefined) {
    and.push({ price: { ...(f.min !== undefined ? { gte: f.min } : {}), ...(f.max !== undefined ? { lte: f.max } : {}) } });
  }
  if (f.minRating) and.push({ reviewCount: { gt: 0 }, avgRating: { gte: f.minRating } });

  const q = (f.q ?? "").trim();
  if (q) {
    const months = ageFromQuery(q);
    if (months !== null) {
      and.push({ ageMinMonths: { lte: months } }, { OR: [{ ageMaxMonths: null }, { ageMaxMonths: { gte: months } }] }, { OR: [{ ageMinMonths: { not: null } }, { ageMaxMonths: { not: null } }] });
    }
    const rest = months !== null ? q.replace(/\b\d{1,2}\s*(?:\+|-?\s*(?:yr|yrs|year|years|yo)\b)/gi, " ") : q;
    for (const t of tokenize(rest)) {
      const c = { contains: t, mode: "insensitive" as const };
      const skillHits = SKILLS.filter((s) => s.label.toLowerCase().includes(t) || s.slug.includes(t)).map((s) => s.slug);
      and.push({
        OR: [
          { name: c }, { brand: c }, { shortDescription: c }, { description: c }, { sku: c }, { materials: c },
          { category: { name: c } },
          ...(skillHits.length ? [{ skills: { hasSome: skillHits } }] : []),
        ],
      });
    }
  }
  return { AND: and };
}

export function buildOrderBy(sort: SortKey): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "new": return [{ createdAt: "desc" }];
    case "price_asc": return [{ price: "asc" }, { id: "asc" }];
    case "price_desc": return [{ price: "desc" }, { id: "asc" }];
    case "rating": return [{ avgRating: "desc" }, { reviewCount: "desc" }, { id: "asc" }];
    case "bestselling": return [{ soldCount: "desc" }, { createdAt: "desc" }];
    default: return [{ isFeatured: "desc" }, { soldCount: "desc" }, { reviewCount: "desc" }, { createdAt: "desc" }];
  }
}

/** Skills and age groups whose names match what is being typed (for autocomplete). */
export function matchTaxonomy(q: string) {
  const t = q.trim().toLowerCase();
  if (t.length < 2) return { skills: [], ages: [] };
  return {
    skills: SKILLS.filter((s) => s.label.toLowerCase().includes(t) || s.slug.includes(t)).slice(0, 3),
    ages: AGE_GROUPS.filter((a) => a.label.toLowerCase().includes(t) || a.slug.includes(t)).slice(0, 2),
  };
}
