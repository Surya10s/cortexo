import type { Metadata } from "next";
import { notFound } from "next/navigation";
import HubPage from "@/components/HubPage";
import { SKILLS, skillBySlug } from "@/lib/taxonomy";
import { getTaxonomyCounts } from "@/lib/data";
import { clip, listingSeo, type ListingQuery } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<ListingQuery> };
export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache
export const generateStaticParams = () => SKILLS.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const s = skillBySlug((await params).slug);
  if (!s) return {};
  const counts = await getTaxonomyCounts();
  return {
    title: s.headline, description: clip(s.intro), ...listingSeo(`/skills/${s.slug}`, await searchParams),
    ...((counts.skills[s.slug] ?? 0) === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function SkillPage({ params, searchParams }: Props) {
  const s = skillBySlug((await params).slug);
  if (!s) notFound();
  return (
    <HubPage
      crumbs={[{ name: "Shop by skill", path: "/shop" }, { name: s.label, path: `/skills/${s.slug}` }]}
      eyebrow="Shop by skill" emoji={s.emoji} tone={s.tone} title={s.headline} intro={s.intro} lookFor={s.lookFor}
      basePath={`/skills/${s.slug}`} fixed={{ skill: s.slug }} sp={await searchParams} current={{ skill: s.slug }}
    />
  );
}
