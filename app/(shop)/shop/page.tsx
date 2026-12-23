import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import SearchBox from "@/components/SearchBox";
import ProductListing from "@/components/ProductListing";
import { listingSeo, type ListingQuery } from "@/lib/seo";

type Props = { searchParams: Promise<ListingQuery> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  return {
    title: sp.q ? `Search results for “${String(sp.q).slice(0, 40)}”` : "Shop all educational toys",
    description: "Our full collection of carefully chosen educational toys for ages 0 to 12, with the age each toy suits and what it helps practise.",
    ...listingSeo("/shop", sp),
  };
}

export default async function Shop({ searchParams }: Props) {
  const sp = await searchParams;
  return (
    <div className="container-x py-8 sm:py-10">
      <Breadcrumbs items={[{ name: "Shop", path: "/shop" }]} />
      <h1 className="mt-5 display-xl !text-[2.25rem] sm:!text-5xl">{sp.q ? "Search results" : "Find their next favourite."}</h1>
      <p className="mt-3 max-w-[46ch] text-base leading-7 text-ink-soft sm:text-lg">A thoughtfully picked collection of toys for growing minds. Pick an age below, or <Link href="/#birthday" className="font-semibold text-primary underline underline-offset-4">use your child&rsquo;s birthday</Link>.</p>
      <div className="mt-6 max-w-md"><SearchBox /></div>
      <div className="mt-6"><ProductListing basePath="/shop" sp={sp} /></div>
    </div>
  );
}
