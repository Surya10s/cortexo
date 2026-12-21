import type { Metadata } from "next";
import Link from "next/link";
import { Leaf, MonitorOff, Puzzle, Sprout } from "lucide-react";
import { getHomeData, type CardProduct } from "@/lib/data";
import { AGE_GROUPS, matchesAgeGroup } from "@/lib/taxonomy";
import { COMMUNITY_PHOTOS, HERO_PHOTOS, type HeroPhoto } from "@/lib/banners";
import { optimizeImage } from "@/lib/image";
import { ageLook } from "@/lib/brandVisuals";
import { brand } from "@/theme/theme.config";
import Hero from "@/components/Hero";
import ProductCard, { type CardBadge } from "@/components/ProductCard";
import Stars from "@/components/Stars";

export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache

export const metadata: Metadata = {
  title: { absolute: `${brand.name}: Thoughtfully chosen educational toys for ages 0 to 12` },
  description: "A small, carefully chosen collection of educational toys for children aged 0 to 12. Each toy shows the age it suits, what it helps practise and how to play.",
  alternates: { canonical: "/" },
};

const band = "py-16 sm:py-24";

export default async function Home() {
  const d = await getHomeData();

  // Everything we know about, without repeats: used for the hero collage, the brand story photo and age cards.
  const pool = [...d.featured, ...d.bestSellers, ...d.latest].filter((p, i, a) => a.findIndex((x) => x.id === p.id) === i);
  // Products that still show the "photo coming soon" placeholder are never used as decorative pictures.
  const pictured = pool.filter((p) => p.image && !p.image.includes("coming-soon"));
  const heroPhotos: HeroPhoto[] = [...HERO_PHOTOS, ...pictured.map((p) => ({ src: p.image, alt: p.imageAlt || p.name }))].slice(0, 3);

  // Featured: bestsellers once there are real sales, otherwise the products you mark as featured, otherwise the newest.
  const hasBestsellers = d.bestSellers.length >= 4;
  const source = hasBestsellers ? d.bestSellers : d.featured.length >= 4 ? d.featured : pool;
  const featured = source.length >= 4 ? source.slice(0, Math.min(8, source.length - (source.length % 4))) : source;
  const badge: CardBadge | undefined = hasBestsellers ? "Bestseller" : undefined;

  // Each age card shows a different toy, preferring one that starts within that age band.
  const used = new Set<string>();
  const ages = AGE_GROUPS.map((g) => {
    const fits = pictured.filter((p) => matchesAgeGroup(p.ageMinMonths, p.ageMaxMonths, g) && !used.has(p.id));
    const inBand = (p: CardProduct) => (p.ageMinMonths ?? 0) >= g.minMonths && (g.maxMonths === null || (p.ageMinMonths ?? 0) < g.maxMonths);
    const pic = fits.find(inBand) ?? fits[0];
    if (pic) used.add(pic.id);
    return { g, count: d.counts?.ages?.[g.slug] ?? 0, pic };
  }).filter((a) => a.count > 0);

  const storyPhoto = pictured.find((p) => !featured.slice(0, 4).some((f) => f.id === p.id) && !heroPhotos.some((h) => h.src === p.image)) ?? pictured[0];
  const gallery = COMMUNITY_PHOTOS.length >= 3 ? COMMUNITY_PHOTOS : [];
  const reviews = d.testimonials.slice(0, 3);

  const reasons = [
    { Icon: Puzzle, title: "Carefully curated", text: "A small range on purpose. Every toy is chosen by hand and earns its place." },
    { Icon: Sprout, title: "Learning through play", text: "Each toy shows what it helps practise, from counting to fine motor skills." },
    { Icon: MonitorOff, title: "Screen-free fun", text: "No batteries, no apps, no screens. Just hands, ideas and imagination." },
    { Icon: Leaf, title: "Child development focused", text: "Every toy is matched to an age range, so it fits where your child is now." },
  ];

  return (
    <>
      {/* 1. Hero */}
      <Hero photos={heroPhotos} />

      {/* 2. Featured products */}
      {featured.length > 0 && (
        <section aria-labelledby="feat-h" className={`container-x ${band}`}>
          <div className="mx-auto max-w-2xl text-center">
            <h2 id="feat-h" className="section-title">{hasBestsellers ? "Our bestsellers" : "Our favourite toys"}</h2>
            <p className="mt-4 text-base leading-7 text-ink-soft sm:text-lg">A few of the toys parents keep coming back for.</p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:mt-14 sm:gap-x-6 lg:grid-cols-4">
            {featured.map((p, i) => <ProductCard key={p.id} product={p} badge={badge} priority={i < 2} />)}
          </div>
          <div className="mt-12 text-center">
            <Link href="/shop" className="btn btn-primary min-h-[54px] px-9 text-base">Explore all toys</Link>
          </div>
        </section>
      )}

      {/* 3. Shop by age */}
      {ages.length > 0 && (
        <section id="shop-by-age" aria-labelledby="age-h" className={`scroll-mt-24 bg-secondary ${band}`}>
          <div className="container-x">
            <h2 id="age-h" className="section-title text-center !text-accent">Shop by age</h2>
            <ul className="no-scrollbar -mx-4 mt-10 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-12 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-5">
              {ages.map(({ g, count, pic }) => {
                const look = ageLook(g.slug);
                const light = look.tile === "bg-secondary";
                return (
                  <li key={g.slug} className="w-[44%] shrink-0 snap-start sm:w-auto">
                    <Link href={`/age/${g.slug}`}
                      className={`group flex h-full flex-col items-center rounded-[1.75rem] p-4 pb-5 text-center transition-transform duration-300 motion-safe:hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-secondary ${light ? "bg-canvas" : look.tile}`}>
                      <span className="block aspect-square w-full overflow-hidden rounded-full bg-surface">
                        {pic && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={optimizeImage(pic.image, 300)} alt="" width={300} height={300} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                        )}
                      </span>
                      <span className="mt-4 font-heading text-[1.35rem] font-bold leading-none text-primary sm:text-2xl">{g.short} years</span>
                      <span className="mt-1.5 text-[13px] font-semibold text-ink-soft">{count} {count === 1 ? "toy" : "toys"}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* 4. Why us */}
      <section aria-labelledby="why-h" className={`container-x ${band}`}>
        <h2 id="why-h" className="section-title text-center">Why {brand.name}?</h2>
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:mt-14 sm:gap-x-6 lg:grid-cols-4">
          {reasons.map(({ Icon, title, text }) => (
            <li key={title} className="text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-accent text-primary sm:h-20 sm:w-20">
                <Icon className="h-7 w-7 sm:h-9 sm:w-9" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-heading text-lg font-bold leading-tight text-primary sm:mt-5 sm:text-[1.35rem]">{title}</h3>
              <p className="mx-auto mt-2 max-w-[30ch] text-sm leading-6 text-ink-soft sm:text-[15px] sm:leading-7">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. Brand story */}
      <section aria-labelledby="story-h" className={`bg-mint ${band}`}>
        <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {storyPhoto && (
            <div className="relative mx-auto w-full max-w-[520px]">
              <span className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-accent sm:h-32 sm:w-32" aria-hidden="true" />
              <div className="relative aspect-[5/4] overflow-hidden rounded-[2.25rem] bg-surface">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={optimizeImage(storyPhoto.image, 900)} alt={storyPhoto.imageAlt || storyPhoto.name} width={900} height={720} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </div>
            </div>
          )}
          <div className="text-center lg:text-left">
            <h2 id="story-h" className="section-title mx-auto max-w-[14ch] lg:mx-0">Less Screen Time. More Wonder Time.</h2>
            <p className="mx-auto mt-6 max-w-[52ch] text-base leading-8 text-ink-soft sm:text-lg lg:mx-0">
              {brand.name} started with a simple idea: children don&rsquo;t need more toys, they need better ones. So we keep
              our shelf small and choose every toy by hand, looking for the kind of play that lets children explore, think,
              create and learn at their own pace, with their hands and their imagination.
            </p>
            <ul className="mt-7 flex flex-wrap justify-center gap-2 lg:justify-start" aria-label="What children do with our toys">
              {["Explore", "Think", "Create", "Learn"].map((w) => (
                <li key={w} className="rounded-full bg-surface px-5 py-2 font-heading text-lg font-semibold text-primary">{w}</li>
              ))}
            </ul>
            <Link href="/info#about" className="btn btn-outline mt-9 min-h-[52px] px-8">Read our story</Link>
          </div>
        </div>
      </section>

      {/* 6. Customer experiences: real photos (only when added) and verified reviews */}
      {(gallery.length > 0 || reviews.length > 0) && (
        <section aria-labelledby="fam-h" className={`bg-accent ${band}`}>
          <div className="container-x">
            <h2 id="fam-h" className="section-title text-center">From our families</h2>
            {gallery.length > 0 && (
              <ul className="mt-10 columns-2 gap-4 sm:mt-14 sm:gap-6 lg:columns-3">
                {gallery.map((p, i) => (
                  <li key={p.src + i} className="mb-4 break-inside-avoid overflow-hidden rounded-[1.5rem] bg-surface sm:mb-6">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={optimizeImage(p.src, 700)} alt={p.alt} loading="lazy" decoding="async" className="block h-auto w-full" />
                  </li>
                ))}
              </ul>
            )}
            {reviews.length > 0 && (
              <ul className="mt-10 grid gap-4 sm:mt-12 md:grid-cols-2 lg:grid-cols-3">
                {reviews.map((r) => (
                  <li key={r.id} className="flex flex-col rounded-[1.75rem] bg-primary p-7 text-on-primary">
                    <Stars value={r.rating} className="text-lg text-accent" />
                    {r.title && <p className="mt-4 font-heading text-xl font-semibold">{r.title}</p>}
                    <blockquote className="mb-6 mt-2 line-clamp-5 text-[15px] leading-7 text-on-primary/90">{r.body}</blockquote>
                    <p className="mt-auto border-t border-on-primary/20 pt-4 text-sm">
                      <b className="font-semibold">{r.authorName}</b>
                      <span className="text-on-primary/75"> on </span>
                      <Link href={`/products/${r.product.slug}`} className="underline decoration-on-primary/40 underline-offset-4 hover:decoration-on-primary">{r.product.name}</Link>
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* 7. Final call to action */}
      <section aria-labelledby="cta-h" className={`-mb-20 bg-secondary text-center ${band}`}>
        <div className="container-x">
          <h2 id="cta-h" className="section-title mx-auto max-w-[18ch] !text-accent">Ready for Their Next Little Discovery?</h2>
          <Link href="/shop" className="btn mt-9 min-h-[56px] bg-accent px-10 text-base text-primary hover:brightness-95">Shop all toys</Link>
        </div>
      </section>
    </>
  );
}
