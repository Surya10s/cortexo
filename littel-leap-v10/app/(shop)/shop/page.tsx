import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductListing from "@/components/ProductListing";
import { listingSeo, type ListingQuery } from "@/lib/seo";

type Props = { searchParams: Promise<ListingQuery> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  return {
    title: sp.q ? `Search results for “${String(sp.q).slice(0, 40)}”` : "Shop all educational toys",
    description: "Our full collection of hand-picked educational toys for ages 0 to 12, with the age each toy suits and what it helps practise.",
    ...listingSeo("/shop", sp),
  };
}

export default async function Shop({ searchParams }: Props) {
  const sp = await searchParams;
  return (
    <div className="container-x py-8 sm:py-10">
      <Breadcrumbs items={[{ name: "Shop", path: "/shop" }]} />
      <h1 className="mt-6 text-center font-heading text-[2.5rem] font-bold leading-none sm:text-6xl">{sp.q ? "Search results" : "All toys"}</h1>
      <p className="mx-auto mt-4 max-w-[46ch] text-center text-base leading-7 text-ink-soft sm:text-lg">Every toy in our small collection, chosen by hand. Pick an age to narrow it down.</p>
      <div className="mt-10"><ProductListing basePath="/shop" sp={sp} /></div>
    </div>
  );
}
