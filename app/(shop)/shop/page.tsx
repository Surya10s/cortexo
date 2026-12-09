import type { Metadata } from "next";
import ProductListing, { type ListingParams } from "@/components/ProductListing";

export const metadata: Metadata = { title: "Shop all products" };

export default async function Shop({ searchParams }: { searchParams: Promise<ListingParams> }) {
  const sp = await searchParams;
  return (
    <ProductListing
      sp={sp}
      basePath="/shop"
      title={sp.q ? "Search results" : "All products"}
      description={sp.q ? `Showing results for "${sp.q.slice(0, 80)}"` : "Browse everything in the shop."}
    />
  );
}
