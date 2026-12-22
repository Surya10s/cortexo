import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import ProductRail from "@/components/ProductRail";
import ShareButton from "@/components/ShareButton";
import { Markdown, extractHeadings } from "@/lib/markdown";
import { getArticle } from "@/lib/data";
import { OG_BASE, articleLd, clip, ogImage } from "@/lib/seo";
import { optimizeImage } from "@/lib/image";
import { ageGroupBySlug, skillBySlug } from "@/lib/taxonomy";

export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache
export async function generateStaticParams() {
  return []; // pages are built on first request, then cached and refreshed every 60s
}
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getArticle((await params).slug);
  if (!data) return { title: "Article not found", robots: { index: false } };
  const a = data.article;
  const description = clip(a.seoDescription || a.excerpt);
  return {
    title: a.seoTitle || a.title, description, alternates: { canonical: `/learn/${a.slug}` },
    openGraph: { ...OG_BASE, type: "article", title: a.seoTitle || a.title, description, publishedTime: a.publishedAt, modifiedTime: a.updatedAt, images: ogImage(a.coverImage) },
  };
}

export default async function ArticlePage({ params }: Props) {
  const data = await getArticle((await params).slug);
  if (!data) notFound();
  const { article: a, products, more } = data;
  const toc = extractHeadings(a.body);
  const age = ageGroupBySlug(a.ageGroup), skill = skillBySlug(a.skill);
  const minutes = Math.max(1, Math.round(a.body.split(/\s+/).length / 200));
  return (
    <article className="pb-8">
      <JsonLd data={articleLd({ title: a.title, description: a.seoDescription || a.excerpt, path: `/learn/${a.slug}`, image: a.coverImage, published: a.publishedAt, modified: a.updatedAt })} />
      <div className="container-x max-w-4xl py-8 sm:py-10">
        <Breadcrumbs items={[{ name: "Learning hub", path: "/learn" }, { name: a.title, path: `/learn/${a.slug}` }]} />
        <p className="eyebrow mt-6">{a.topic ?? "Guide"}</p>
        <h1 className="mt-2 font-heading text-[2.1rem] font-extrabold leading-[1.06] tracking-[-0.015em] sm:text-5xl">{a.title}</h1>
        <p className="mt-4 text-lg leading-8 text-ink-soft">{a.excerpt}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-muted">
          <time dateTime={a.publishedAt}>{new Date(a.publishedAt).toLocaleDateString("en-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" })}</time>
          <span aria-hidden>·</span><span>{minutes} min read</span>
          <span className="ml-auto"><ShareButton url={`/learn/${a.slug}`} title={a.title} variant="pill" /></span>
        </div>
        {a.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={optimizeImage(a.coverImage, 1200)} alt={a.coverAlt || a.title} width={1200} height={675} fetchPriority="high" className="mt-8 aspect-video w-full rounded-4xl object-cover" />
        )}
        {toc.length > 2 && (
          <nav aria-label="In this guide" className="mt-8 rounded-3xl bg-butter p-5">
            <p className="font-heading text-lg font-semibold">In this guide</p>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">{toc.map((h) => <li key={h.id}><a href={`#${h.id}`} className="font-semibold text-primary hover:underline">{h.text}</a></li>)}</ol>
          </nav>
        )}
        <div className="prose-lh mt-6"><Markdown source={a.body} /></div>
        {(age || skill) && (
          <p className="mt-10 flex flex-wrap items-center gap-2 text-sm text-ink-soft">Shop related:
            {age && <Link href={`/age/${age.slug}`} className="chip">Toys for ages {age.label}</Link>}
            {skill && <Link href={`/skills/${skill.slug}`} className="chip">{skill.label} toys</Link>}
          </p>
        )}
      </div>
      <ProductRail id="article-products" eyebrow="From the shop" title="Toys mentioned in this guide" subtitle="Matched to the ages and skills covered above." products={products} />
      {more.length > 0 && (
        <section className="container-x mt-16" aria-labelledby="more-reading">
          <h2 id="more-reading" className="section-title">Keep reading</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">{more.map((m) => <li key={m.slug}><Link href={`/learn/${m.slug}`} className="block h-full rounded-3xl bg-surface p-5 shadow-soft hover:shadow-lift"><span className="eyebrow">{m.topic ?? "Guide"}</span><span className="mt-1 block font-heading text-lg font-semibold">{m.title}</span></Link></li>)}</ul>
        </section>
      )}
    </article>
  );
}
