import Link from "next/link";
import Breadcrumbs from "./Breadcrumbs";
import { CheckIcon } from "./Icons";
import ProductListing from "./ProductListing";
import { toneBg } from "@/lib/tone";
import { AGE_GROUPS, SKILLS, type Tone } from "@/lib/taxonomy";
import { getArticles, getCategories, getTaxonomyCounts } from "@/lib/data";
import type { RawParams } from "@/lib/listingParams";

/** Shared layout for /age/*, /skills/* and /category/*: editorial header, filterable listing, then internal links. */
export default async function HubPage(props: {
  crumbs: { name: string; path: string }[]; eyebrow: string; emoji?: string; tone: Tone; title: string; intro: string;
  lookFor?: string[]; basePath: string; fixed: { category?: string; age?: string; skill?: string }; sp: RawParams;
  image?: string | null; current: { age?: string; skill?: string; category?: string };
}) {
  const [counts, articles, categories] = await Promise.all([getTaxonomyCounts(), getArticles(), getCategories()]);
  const related = articles.filter((a) => (props.current.age && a.ageGroup === props.current.age) || (props.current.skill && a.skill === props.current.skill)).slice(0, 3);
  const ages = AGE_GROUPS.filter((a) => a.slug !== props.current.age && (counts.ages[a.slug] ?? 0) > 0);
  const skills = SKILLS.filter((s) => s.slug !== props.current.skill && (counts.skills[s.slug] ?? 0) > 0);
  return (
    <>
      <section className={`py-10 sm:py-16`}>
        <div className="container-x">
          <Breadcrumbs items={props.crumbs} />
          <div className="mt-8 grid items-end gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="eyebrow">{props.eyebrow}</p>
              <h1 className="mt-3 max-w-3xl font-heading text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.025em] sm:text-5xl">{props.title}</h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-muted sm:text-lg sm:leading-8">{props.intro}</p>
            </div>
            {props.lookFor && props.lookFor.length > 0 && (
              <div className="rounded-2xl bg-white p-6 sm:p-7">
                <h2 className="font-heading text-lg font-semibold">What to look for</h2>
                <ul className="mt-4 space-y-3 text-[15px] leading-6 text-ink-soft">
                  {props.lookFor.map((l) => <li key={l} className="flex gap-3"><CheckIcon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-primary" />{l}</li>)}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="container-x mt-10 sm:mt-14">
        <ProductListing basePath={props.basePath} fixed={props.fixed} sp={props.sp} />
      </div>

      {related.length > 0 && (
        <section className="container-x mt-20 sm:mt-28" aria-labelledby="hub-learn">
          <h2 id="hub-learn" className="section-title">Helpful reading for parents</h2>
          <ul className="mt-8 grid gap-x-8 gap-y-8 md:grid-cols-3">
            {related.map((a) => (
              <li key={a.slug}>
                <Link href={`/learn/${a.slug}`} className="group block h-full border-t border-line pt-5 transition-colors hover:border-primary">
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-primary">{a.topic ?? "Guide"}</span>
                  <span className="mt-2 block font-heading text-lg font-semibold leading-snug transition-colors group-hover:text-primary">{a.title}</span>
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
          {ages.map((a) => <Link key={a.slug} href={`/age/${a.slug}`} className="chip">Ages {a.label}</Link>)}
          {skills.map((s) => <Link key={s.slug} href={`/skills/${s.slug}`} className="chip">{s.label.split(" & ")[0]}</Link>)}
          {categories.filter((c) => c.slug !== props.current.category).map((c) => <Link key={c.slug} href={`/category/${c.slug}`} className="chip">{c.name}</Link>)}
        </div>
      </section>
    </>
  );
}
