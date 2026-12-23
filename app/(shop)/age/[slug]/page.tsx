import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ChildAgeNote from "@/components/ChildAgeNote";
import HubPage from "@/components/HubPage";
import { AGE_GROUPS, ageGroupBySlug } from "@/lib/taxonomy";
import { getTaxonomyCounts } from "@/lib/data";
import { clip, listingSeo, type ListingQuery } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<ListingQuery> };
export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache
export const generateStaticParams = () => AGE_GROUPS.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const g = ageGroupBySlug((await params).slug);
  if (!g) return {};
  const counts = await getTaxonomyCounts();
  const seo = listingSeo(`/age/${g.slug}`, await searchParams);
  return {
    title: g.headline, description: clip(g.intro), ...seo,
    ...((counts.ages[g.slug] ?? 0) === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function AgePage({ params, searchParams }: Props) {
  const g = ageGroupBySlug((await params).slug);
  if (!g) notFound();
  return (
    <HubPage
      crumbs={[{ name: "Shop by age", path: "/shop" }, { name: g.label, path: `/age/${g.slug}` }]}
      eyebrow={`Ages ${g.label}`} emoji={g.emoji} tone={g.tone} title={g.headline} intro={g.intro} lookFor={g.lookFor}
      basePath={`/age/${g.slug}`} fixed={{ age: g.slug }} sp={await searchParams} current={{ age: g.slug }}
      note={<ChildAgeNote slug={g.slug} />}
    />
  );
}
