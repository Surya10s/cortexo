import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductListing from "@/components/ProductListing";
import { listingSeo, type ListingQuery } from "@/lib/seo";

type Props = { searchParams: Promise<ListingQuery> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  return {
    title: sp.q ? `Search results for “${String(sp.q).slice(0, 40)}”` : "Shop educational toys, Montessori & STEM learning toys",
    description: "Browse educational toys by age, skill and category: Montessori, STEM, puzzles and brain-development toys, with clear guidance on what each toy teaches.",
    ...listingSeo("/shop", sp),
  };
}

export default async function Shop({ searchParams }: Props) {
  const sp = await searchParams;
  return (
    <div className="container-x py-8 sm:py-10">
      <Breadcrumbs items={[{ name: "Shop", path: "/shop" }]} />
      <h1 className="mt-4 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">{sp.q ? "Search results" : "All educational toys"}</h1>
      <p className="mt-2 max-w-2xl text-ink-soft">Filter by age, skill or category to find a toy that fits your child right now.</p>
      <div className="mt-8"><ProductListing basePath="/shop" sp={sp} /></div>
    </div>
  );
}
