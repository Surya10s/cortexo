
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategory } from "@/lib/data";
import ProductListing, {
  type ListingParams,
} from "@/components/ProductListing";

const SHOP_NAME = "Littel Leap";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCategory(slug);

  if (!c) return {};

  return {
    title: `${c.name} | ${SHOP_NAME}`,
    description:
      c.description ??
      `Explore ${c.name} at ${SHOP_NAME}. Discover thoughtfully selected educational and brain-development toys for children.`,

    openGraph: {
      title: `${c.name} | ${SHOP_NAME}`,
      description:
        c.description ??
        `Discover educational toys and learning products at ${SHOP_NAME}.`,
      type: "website",
    },

    alternates: {
      canonical: `/category/${c.slug}`,
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<ListingParams>;
}) {
  const [{ slug }, sp] = await Promise.all([
    params,
    searchParams,
  ]);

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
