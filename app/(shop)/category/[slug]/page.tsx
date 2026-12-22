import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HubPage from "@/components/HubPage";
import { getCategory } from "@/lib/data";
import { CATEGORY_COPY } from "@/lib/categoryCopy";
import { OG_BASE, clip, listingSeo, ogImage, type ListingQuery } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<ListingQuery> };

/** The admin description wins when it is the longer, more complete text; otherwise the copy in lib/categoryCopy.ts. */
const introFor = (c: { slug: string; name: string; description: string | null }) => {
  const own = c.description?.trim() ?? "";
  const ours = CATEGORY_COPY[c.slug]?.intro ?? "";
  return (own.length >= ours.length ? own : ours) || `Explore our ${c.name.toLowerCase()}: every toy lists the ages it suits and the skills it supports.`;
};
export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const c = await getCategory((await params).slug);
  if (!c) return {};
  const desc = introFor(c);
  return {
    title: c.name, description: clip(desc), ...listingSeo(`/category/${c.slug}`, await searchParams),
    openGraph: { ...OG_BASE, title: c.name, description: clip(desc), images: ogImage(c.image) },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const c = await getCategory((await params).slug);
  if (!c) notFound();
  return (
    <HubPage
      crumbs={[{ name: "Shop", path: "/shop" }, { name: c.name, path: `/category/${c.slug}` }]}
      eyebrow="Category" tone="butter" title={c.name}
      intro={introFor(c)} lookFor={CATEGORY_COPY[c.slug]?.lookFor}
      basePath={`/category/${c.slug}`} fixed={{ category: c.slug }} sp={await searchParams} current={{ category: c.slug }}
    />
  );
}
