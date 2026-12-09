import type { MetadataRoute } from "next";
import { getSitemapData } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { products, categories } = await getSitemapData();
  return [
    { url: base }, { url: `${base}/shop` }, { url: `${base}/info` },
    ...categories.map((c) => ({ url: `${base}/category/${c.slug}` })),
    ...products.map((p) => ({ url: `${base}/products/${p.slug}`, lastModified: new Date(p.updatedAt) })),
  ];
}
