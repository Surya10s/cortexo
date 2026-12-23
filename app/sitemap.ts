import type { MetadataRoute } from "next";
import { getSitemapData } from "@/lib/data";
import { siteUrl } from "@/lib/seo";
import { AGE_GUIDES } from "@/lib/ageGuides";

export const dynamic = "force-dynamic";

/** Only canonical, indexable URLs: no filtered/sorted/search variants, and no empty age/skill hubs. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const d = await getSitemapData();
  const u = (path: string, priority: number, lastModified?: string, changeFrequency: "daily" | "weekly" | "monthly" = "weekly") =>
    ({ url: `${base}${path}`, priority, changeFrequency, ...(lastModified ? { lastModified: new Date(lastModified) } : {}) });
  return [
    u("", 1, undefined, "daily"), u("/shop", 0.9, undefined, "daily"),
    ...(d.collections.length ? [u("/collections", 0.7)] : []), ...(d.articles.length ? [u("/learn", 0.7)] : []), u("/info", 0.3, undefined, "monthly"),
    ...d.categories.map((c) => u(`/category/${c.slug}`, 0.8)),
    ...d.ages.map((s) => u(`/age/${s}`, 0.8)), ...d.skills.map((s) => u(`/skills/${s}`, 0.8)),
    ...AGE_GUIDES.filter((g) => d.guideYears.includes(g.years)).map((g) => u(`/toys-for/${g.slug}`, 0.8)),
    ...d.collections.map((c) => u(`/collections/${c.slug}`, 0.7, c.updatedAt)),
    ...d.articles.map((a) => u(`/learn/${a.slug}`, 0.6, a.updatedAt, "monthly")),
    ...d.products.map((p) => u(`/products/${p.slug}`, 0.8, p.updatedAt)),
  ];
}
