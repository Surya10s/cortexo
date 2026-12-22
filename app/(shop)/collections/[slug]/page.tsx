import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import ProductCard from "@/components/ProductCard";
import JsonLd from "@/components/JsonLd";
import { getCollection, getCollections } from "@/lib/data";
import { OG_BASE, clip, itemListLd, ogImage } from "@/lib/seo";
import { optimizeImage } from "@/lib/image";

export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache
export async function generateStaticParams() {
  return []; // pages are built on first request, then cached and refreshed every 60s
}
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getCollection((await params).slug);
  if (!data) return { title: "Collection not found", robots: { index: false } };
  const c = data.collection;
  const description = clip(c.seoDescription || c.description || c.tagline || `Hand-picked educational toys: ${c.name}.`);
  return {
    title: c.seoTitle || c.name, description, alternates: { canonical: `/collections/${c.slug}` },
    openGraph: { ...OG_BASE, title: c.seoTitle || c.name, description, images: ogImage(c.image) },
    ...(data.products.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function CollectionPage({ params }: Props) {
  const slug = (await params).slug;
  const [data, all] = await Promise.all([getCollection(slug), getCollections()]);
  if (!data) notFound();
  const { collection: c, products } = data;
  const others = all.filter((x) => x.slug !== c.slug).slice(0, 6);
  return (
    <div className="pb-8">
      <JsonLd data={itemListLd(c.name, products.map((p) => ({ name: p.name, path: `/products/${p.slug}` })))} />
      <section className="bg-butter py-8 sm:py-12">
        <div className="container-x">
          <Breadcrumbs items={[{ name: "Collections", path: "/collections" }, { name: c.name, path: `/collections/${c.slug}` }]} />
          <div className="mt-5 grid items-center gap-6 lg:grid-cols-[1.3fr_1fr]">
            <div>
              <p className="eyebrow">Curated collection</p>
              <h1 className="mt-2 font-heading text-[2.1rem] font-extrabold tracking-[-0.015em] sm:text-5xl">{c.name}</h1>
              {c.tagline && <p className="mt-3 text-lg text-ink-soft">{c.tagline}</p>}
              {c.description && <p className="mt-4 max-w-2xl whitespace-pre-line leading-8 text-ink-soft">{c.description}</p>}
            </div>
            {c.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={optimizeImage(c.image, 800)} alt={c.imageAlt || c.name} width={800} height={600} fetchPriority="high" className="aspect-[4/3] w-full rounded-4xl object-cover shadow-lift" />
            )}
          </div>
        </div>
      </section>
      <div className="container-x mt-10">
        {products.length === 0 ? <p className="rounded-4xl bg-surface p-10 text-center text-ink-soft shadow-soft">This collection is being restocked. <Link href="/shop" className="font-bold text-primary underline">Browse all toys</Link>.</p> : (
          <div className="masonry">{products.map((p, i) => <div key={p.id}><ProductCard product={p} tall={i % 3 === 1} priority={i < 2} /></div>)}</div>
        )}
        {others.length > 0 && (
          <div className="mt-14"><h2 className="section-title">More collections</h2><div className="mt-4 flex flex-wrap gap-2">{others.map((o) => <Link key={o.id} href={`/collections/${o.slug}`} className="chip">{o.name}</Link>)}</div></div>
        )}
      </div>
    </div>
  );
}
