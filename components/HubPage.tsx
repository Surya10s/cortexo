import Link from "next/link";
import Breadcrumbs from "./Breadcrumbs";
import { CheckIcon } from "./Icons";
import ProductListing from "./ProductListing";
import { ageLook, skillLook } from "@/lib/brandVisuals";
import { AGE_GUIDES } from "@/lib/ageGuides";
import { AGE_GROUPS, SKILLS, type Tone } from "@/lib/taxonomy";
import { getArticles, getCategories, getTaxonomyCounts } from "@/lib/data";
import type { RawParams } from "@/lib/listingParams";

/** Shared layout for /age/*, /skills/* and /category/*: editorial header, filterable listing, then internal links. */
export default async function HubPage(props: {
  crumbs: { name: string; path: string }[]; eyebrow: string; emoji?: string; tone: Tone; title: string; intro: string;
  lookFor?: string[]; basePath: string; fixed: { category?: string; age?: string; skill?: string }; sp: RawParams;
  image?: string | null; current: { age?: string; skill?: string; category?: string }; note?: React.ReactNode;
}) {
  const [counts, articles, categories] = await Promise.all([getTaxonomyCounts(), getArticles(), getCategories()]);
  const related = articles.filter((a) => (props.current.age && a.ageGroup === props.current.age) || (props.current.skill && a.skill === props.current.skill)).slice(0, 3);
  const ages = AGE_GROUPS.filter((a) => a.slug !== props.current.age && (counts.ages[a.slug] ?? 0) > 0);
  const skills = SKILLS.filter((s) => s.slug !== props.current.skill && (counts.skills[s.slug] ?? 0) > 0);
  // Each hub wears its own colour: an age's tile and shape, a skill's tile and icon, or yellow for categories.
  const age = props.current.age ? ageLook(props.current.age) : null;
  const skill = props.current.skill ? skillLook(props.current.skill) : null;
  const tile = age?.tile ?? skill?.tile ?? "bg-butter";
  return (
    <>
      <div className="container-x pt-6 sm:pt-8"><Breadcrumbs items={props.crumbs} /></div>

      <div className="container-x mt-5">
        <h1 className="section-title max-w-[24ch]">{props.title}</h1>
        {props.note}
      </div>

      <div className="container-x mt-6 sm:mt-8">
        <ProductListing basePath={props.basePath} fixed={props.fixed} sp={props.sp} />
      </div>

      {related.length > 0 && (
        <section className="container-x mt-20 sm:mt-28" aria-labelledby="hub-learn">
          <h2 id="hub-learn" className="section-title">Helpful reading for parents</h2>
          <ul className="mt-8 grid gap-x-8 gap-y-8 md:grid-cols-3">
            {related.map((a) => (
              <li key={a.slug}>
                <Link href={`/learn/${a.slug}`} className="group block h-full border-t border-line pt-5 transition-colors hover:border-primary">
                  <span className="text-sm font-semibold text-secondary">{a.topic ?? "Guide"}</span>
                  <span className="mt-2 block font-heading text-lg font-bold leading-snug transition-colors group-hover:text-primary">{a.title}</span>
                  <span className="mt-2 line-clamp-2 block text-[15px] leading-7 text-muted">{a.excerpt}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="container-x mt-20 sm:mt-28" aria-label="Keep exploring">
        <h2 className="section-title">Keep exploring</h2>
        <div className="mt-6 flex flex-wrap gap-2.5">
          {AGE_GUIDES.filter((g) => g.group === props.current.age).map((g) => <Link key={g.slug} href={`/toys-for/${g.slug}`} className="chip">Guide: toys for {g.years}-year-olds</Link>)}
          {ages.map((a) => <Link key={a.slug} href={`/age/${a.slug}`} className="chip">Ages {a.label}</Link>)}
          {skills.map((s) => <Link key={s.slug} href={`/skills/${s.slug}`} className="chip">{s.label.split(" & ")[0]}</Link>)}
          {categories.filter((c) => c.slug !== props.current.category).map((c) => <Link key={c.slug} href={`/category/${c.slug}`} className="chip">{c.name}</Link>)}
        </div>
      </section>
      <section className="container-x mt-20 sm:mt-28" aria-label="Buying guide">
        <div className={`relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-10 sm:py-14 lg:px-14 ${tile} text-ink`}>
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-8 -right-8 hidden h-48 w-48 sm:block lg:h-64 lg:w-64">
            {age ? <span className={`absolute inset-0 ${age.shape} ${age.shapeClass === "shape-quarter" ? "shape-quarter-l" : age.shapeClass}`} />
              : skill ? <span className="absolute inset-0 grid place-items-center rounded-full bg-surface/70"><skill.Icon className={`h-24 w-24 lg:h-32 lg:w-32 ${skill.icon}`} strokeWidth={1.5} /></span>
              : <span className="absolute inset-0 bg-blush shape-arch" />}
          </div>
          <div className="relative grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:items-end lg:pr-40">
            <div>
              <p className={`text-sm font-semibold text-ink-soft`}>{props.eyebrow}</p>
              <h2 className={`mt-3 max-w-[20ch] font-heading text-[1.75rem] font-bold leading-[1.1] sm:text-4xl text-ink`}>Choosing well</h2>
              <p className={`mt-5 max-w-[62ch] text-base leading-7 sm:text-lg sm:leading-8 text-ink-soft`}>{props.intro}</p>
            </div>
            {props.lookFor && props.lookFor.length > 0 && (
              <div className="rounded-3xl bg-surface p-6 text-ink sm:p-7">
                <h3 className="font-heading text-lg font-bold">What to look for</h3>
                <ul className="mt-4 space-y-3 text-[15px] leading-6 text-ink-soft">
                  {props.lookFor.map((l) => <li key={l} className="flex gap-3"><CheckIcon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-success" />{l}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
