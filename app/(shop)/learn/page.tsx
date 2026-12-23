import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { AGE_GUIDES } from "@/lib/ageGuides";
import { getArticles } from "@/lib/data";
import { optimizeImage } from "@/lib/image";

export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache
export const metadata: Metadata = {
  title: "Learning hub: guides to educational toys & child development",
  description: "Practical, honest guides for parents: choosing age-appropriate educational toys, Montessori and STEM toys, and easy indoor learning activities.",
  alternates: { canonical: "/learn" },
};

export default async function Learn() {
  const list = await getArticles();
  return (
    <div className="container-x py-8 sm:py-10">
      <Breadcrumbs items={[{ name: "Learning hub", path: "/learn" }]} />
      <h1 className="mt-4 font-heading text-[2.1rem] font-extrabold tracking-[-0.015em] sm:text-5xl">The learning hub</h1>
      <p className="mt-3 max-w-2xl text-lg text-ink-soft">Practical guides on choosing toys, supporting skills through play, and making the most of playtime at home.</p>
      <div className="mt-6 flex flex-wrap items-center gap-2.5">
        <p className="mr-1 text-[15px] font-semibold text-ink">Buying guides by age:</p>
        {AGE_GUIDES.map((g) => <Link key={g.slug} href={`/toys-for/${g.slug}`} className="chip min-h-[44px] !px-4 !text-sm">{g.years}-year-olds</Link>)}
      </div>
      {list.length === 0 ? <p className="mt-10 rounded-4xl bg-butter p-10 text-center text-ink-soft">Guides are on their way.</p> : (
        <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {list.map((a, i) => (
            <li key={a.slug}>
              <Link href={`/learn/${a.slug}`} className="group flex h-full flex-col overflow-hidden rounded-4xl bg-surface shadow-soft transition hover:-translate-y-1 hover:shadow-lift">
                {a.coverImage && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={optimizeImage(a.coverImage, 640)} alt={a.coverAlt || a.title} width={640} height={400} loading={i < 2 ? "eager" : "lazy"} decoding="async" className="aspect-[8/5] w-full object-cover" />
                )}
                <span className="flex flex-1 flex-col p-6">
                  <span className="eyebrow">{a.topic ?? "Guide"}</span>
                  <span className="mt-2 font-heading text-xl font-semibold leading-snug group-hover:text-primary">{a.title}</span>
                  <span className="mt-2 line-clamp-3 text-sm leading-6 text-ink-soft">{a.excerpt}</span>
                  <span className="mt-auto pt-4 text-xs font-bold text-muted">{a.minutes} min read</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
