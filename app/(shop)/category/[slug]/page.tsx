import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategory } from "@/lib/data";
import ProductListing, { type ListingParams } from "@/components/ProductListing";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCategory(slug);
  return c ? { title: c.name, description: c.description ?? undefined } : {};
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<ListingParams> }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const c = await getCategory(slug);
  if (!c) notFound();
  return (
    <ProductListing
      sp={sp}
      categorySlug={c.slug}
      basePath={`/category/${c.slug}`}
      title={c.name}
      description={c.description}
    />
  );
}