import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getCollections } from "@/lib/data";
import { optimizeImage } from "@/lib/image";
import { toneBg } from "@/lib/tone";

export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache
export const metadata: Metadata = {
  title: "Collections & gift guides",
  description: "Curated educational toy collections and gift ideas, hand-picked by theme, age and skill.",
  alternates: { canonical: "/collections" },
};

export default async function Collections() {
  const list = await getCollections();
  const tones = ["butter", "mint", "blush", "sky", "lilac"] as const;
  return (
    <div className="container-x py-8 sm:py-10">
      <Breadcrumbs items={[{ name: "Collections", path: "/collections" }]} />
      <h1 className="mt-4 font-heading text-[2.1rem] font-extrabold tracking-[-0.015em] sm:text-5xl">Collections &amp; gift guides</h1>
      <p className="mt-3 max-w-2xl text-lg text-ink-soft">Themed edits to help you find the right toy faster.</p>
      {list.length === 0 ? (
        <p className="mt-10 rounded-4xl bg-butter p-10 text-center text-ink-soft">New collections are coming soon. <Link href="/shop" className="font-bold text-primary underline">Browse all toys</Link> in the meantime.</p>
      ) : (
        <div className="masonry mt-8">
          {list.map((c, i) => (
            <div key={c.id}>
              <Link href={`/collections/${c.slug}`} className={`group block overflow-hidden rounded-4xl ${toneBg[tones[i % 5]]} shadow-soft transition hover:shadow-lift`}>
                {c.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={optimizeImage(c.image, 640)} alt={c.imageAlt || c.name} width={640} height={i % 2 ? 800 : 560} loading={i < 2 ? "eager" : "lazy"} decoding="async" className={`w-full object-cover ${i % 2 ? "aspect-[4/5]" : "aspect-[8/5]"}`} />
                )}
                <span className="block p-5">
                  <span className="block font-heading text-xl font-semibold">{c.name}</span>
                  {c.tagline && <span className="mt-1 block text-sm text-ink-soft">{c.tagline}</span>}
                  <span className="mt-3 block text-xs font-bold text-primary-dark">{c._count.products} toys →</span>
                </span>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
