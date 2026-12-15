import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HubPage from "@/components/HubPage";
import { getCategory } from "@/lib/data";
import { clip, listingSeo, ogImage, type ListingQuery } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<ListingQuery> };
export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const c = await getCategory((await params).slug);
  if (!c) return {};
  const desc = c.description || `Shop ${c.name.toLowerCase()}: educational toys chosen for how children learn, with age and skill guidance on every product.`;
  return {
    title: c.name, description: clip(desc), ...listingSeo(`/category/${c.slug}`, await searchParams),
    openGraph: { title: c.name, description: clip(desc), images: ogImage(c.image) },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const c = await getCategory((await params).slug);
  if (!c) notFound();
  return (
    <HubPage
      crumbs={[{ name: "Shop", path: "/shop" }, { name: c.name, path: `/category/${c.slug}` }]}
      eyebrow="Category" tone="butter" title={c.name}
      intro={c.description || `Explore our ${c.name.toLowerCase()} collection: every toy lists the ages it suits and the skills it supports.`}
      basePath={`/category/${c.slug}`} fixed={{ category: c.slug }} sp={await searchParams} current={{ category: c.slug }}
    />
  );
}
