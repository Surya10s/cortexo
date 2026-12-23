import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import Breadcrumbs from "@/components/Breadcrumbs";
import { CheckIcon } from "@/components/Icons";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";
import { AGE_GUIDES, ageGuideBySlug } from "@/lib/ageGuides";
import { getToysForYears } from "@/lib/data";
import { OG_BASE, faqLd, itemListLd, ogImage } from "@/lib/seo";
import { ageGroupBySlug } from "@/lib/taxonomy";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache
export const generateStaticParams = () => AGE_GUIDES.map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = ageGuideBySlug((await params).slug);
  if (!g) return {};
  const toys = await getToysForYears(g.years);
  const url = `/toys-for/${g.slug}`;
  return {
    title: g.seoTitle, description: g.seoDescription, alternates: { canonical: url },
    openGraph: { ...OG_BASE, title: g.seoTitle, description: g.seoDescription, url, images: ogImage(toys[0]?.image) },
    ...(toys.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

const text = "mt-4 max-w-[64ch] text-base leading-8 text-ink-soft sm:text-[17px]";

export default async function ToysForAge({ params }: Props) {
  const g = ageGuideBySlug((await params).slug);
  if (!g) notFound();
  const toys = await getToysForYears(g.years);
  const group = ageGroupBySlug(g.group);
  return (
    <>
      <JsonLd data={[faqLd(g.faqs), ...(toys.length ? [itemListLd(g.title, toys.map((t) => ({ name: t.name, path: `/products/${t.slug}` })))] : [])]} />
      <div className="container-x pt-6 sm:pt-8">
        <Breadcrumbs items={[{ name: "Shop", path: "/shop" }, { name: g.title, path: `/toys-for/${g.slug}` }]} />
        <h1 className="display-xl mt-5 max-w-[18ch] !text-[2.25rem] sm:!text-5xl">{g.title}</h1>
        <p className="mt-4 max-w-[56ch] text-lg leading-8 text-ink-soft">{g.intro}</p>
      </div>

      {toys.length > 0 && (
        <section aria-labelledby="toys-h" className="container-x mt-10 sm:mt-14">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h2 id="toys-h" className="section-title">Our toys for age {g.years}</h2>
            {group && <Link href={`/age/${group.slug}`} className="link-arrow min-h-[44px]">See all for {group.label}</Link>}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-9 sm:mt-8 sm:gap-x-6 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4">
            {toys.slice(0, 8).map((p, i) => <ProductCard key={p.id} product={p} priority={i < 2} />)}
          </div>
        </section>
      )}

      <section aria-labelledby="how-h" className="container-x mt-16 sm:mt-24">
        <h2 id="how-h" className="section-title">How {g.years}-year-olds learn through play</h2>
        {g.learning.map((t) => <p key={t} className={text}>{t}</p>)}
      </section>

      <section aria-labelledby="types-h" className="container-x mt-16 sm:mt-24">
        <h2 id="types-h" className="section-title">Play that suits this age</h2>
        <ul className="mt-6 grid gap-x-12 sm:mt-8 md:grid-cols-2">
          {g.play.map((p) => (
            <li key={p.title} className="border-t border-line-strong py-5">
              <h3 className="font-heading text-xl font-semibold">{p.title}</h3>
              <p className="mt-1.5 max-w-[52ch] text-base leading-7 text-ink-soft">{p.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Choosing and safety" className="container-x mt-12 grid gap-4 sm:mt-16 lg:grid-cols-2">
        <div className="rounded-[1.75rem] bg-mint p-6 sm:p-9">
          <h2 className="font-heading text-2xl font-bold">What to look for</h2>
          <ul className="mt-4 space-y-3 text-base leading-7 text-ink">
            {g.lookFor.map((l) => <li key={l} className="flex gap-3"><CheckIcon className="mt-1 h-5 w-5 shrink-0 text-success" />{l}</li>)}
          </ul>
        </div>
        <div className="rounded-[1.75rem] bg-butter p-6 sm:p-9">
          <h2 className="font-heading text-2xl font-bold">Before you buy, check safety</h2>
          <ul className="mt-4 space-y-3 text-base leading-7 text-ink">
            {g.safety.map((l) => <li key={l} className="flex gap-3"><ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-primary" aria-hidden="true" /><span>{l}</span></li>)}
          </ul>
        </div>
      </section>

      <section aria-labelledby="q-h" className="container-x mt-16 max-w-3xl sm:mt-24">
        <h2 id="q-h" className="section-title">Questions parents ask</h2>
        <dl className="mt-6 divide-y divide-line-strong border-t border-line-strong sm:mt-8">
          {g.faqs.map((f) => (
            <div key={f.q} className="py-5">
              <dt className="font-heading text-lg font-semibold text-ink sm:text-xl">{f.q}</dt>
              <dd className="mt-2 text-base leading-7 text-ink-soft">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="more-h" className="container-x mt-12 sm:mt-16">
        <h2 id="more-h" className="font-heading text-xl font-semibold">Guides for other ages</h2>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {AGE_GUIDES.filter((x) => x.slug !== g.slug).map((x) => <Link key={x.slug} href={`/toys-for/${x.slug}`} className="chip min-h-[44px] !px-4 !text-sm">{x.years}-year-olds</Link>)}
          <Link href="/learn" className="chip min-h-[44px] !px-4 !text-sm">All guides for parents</Link>
        </div>
      </section>
    </>
  );
}
