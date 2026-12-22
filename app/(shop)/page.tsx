import type { Metadata } from "next";
import Link from "next/link";
import { Hand, MonitorOff, Puzzle, Sprout } from "lucide-react";
import { getHomeData, type CardProduct } from "@/lib/data";
import { AGE_GROUPS, matchesAgeGroup } from "@/lib/taxonomy";
import { COMMUNITY_PHOTOS, FOUNDER_PHOTO } from "@/lib/banners";
import { business } from "@/lib/business";
import { imageSrcSet, optimizeImage } from "@/lib/image";
import { ageLook } from "@/lib/brandVisuals";
import { brand } from "@/theme/theme.config";
import Hero from "@/components/Hero";
import OwnerNote from "@/components/OwnerNote";
import ProductCard, { type CardBadge } from "@/components/ProductCard";
import PromiseStrip from "@/components/PromiseStrip";
import Stars from "@/components/Stars";

export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache

export const metadata: Metadata = {
  title: { absolute: `${brand.name}: Thoughtfully chosen educational toys for ages 0 to 12` },
  description: "A small, carefully chosen collection of educational toys for children aged 0 to 12. Each toy shows the age it suits, what it helps practise and how to play.",
  alternates: { canonical: "/" },
};

const REASONS = [
  { Icon: Puzzle, tile: "bg-butter", title: "A small, chosen range", text: "We would rather offer a few good toys than pages of average ones." },
  { Icon: Sprout, tile: "bg-mint", title: "Learning you can see", text: "Every toy shows the skills it practises, and how to play it together." },
  { Icon: Hand, tile: "bg-blush", title: "Right for their age", text: "Clear age guidance on every toy, so it fits where your child is now." },
  { Icon: MonitorOff, tile: "bg-sky", title: "Away from screens", text: "Hands, ideas and imagination do the work." },
];

export default async function Home() {
  const d = await getHomeData();
  const pool = [...d.featured, ...d.bestSellers, ...d.latest].filter((p, i, a) => a.findIndex((x) => x.id === p.id) === i);
  // Products that still show the "photo coming soon" placeholder are never used as decorative pictures.
  const pictured = pool.filter((p) => p.image && !p.image.includes("coming-soon"));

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

  const gallery = COMMUNITY_PHOTOS.length >= 3 ? COMMUNITY_PHOTOS : [];
  const reviews = d.testimonials.slice(0, 3);
  const { founder } = business;

  return (
    <>
      <Hero />
      <div className="container-x"><PromiseStrip className="border-b border-line py-4 sm:py-5" /></div>

      {/* 1. Featured toys */}
      {featured.length > 0 && (
        <section aria-labelledby="feat-h" className="container-x pt-12 sm:pt-16">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h2 id="feat-h" className="section-title">{hasBestsellers ? "Our bestsellers" : "Toys to start with"}</h2>
            <Link href="/shop" className="link-arrow min-h-[44px]">See all toys</Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-9 sm:mt-8 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
            {featured.map((p) => <ProductCard key={p.id} product={p} badge={badge} />)}
          </div>
        </section>
      )}

      {/* 2. Shop by age */}
      {ages.length > 0 && (
        <section id="shop-by-age" aria-labelledby="age-h" className="container-x scroll-mt-24 pt-16 sm:pt-24">
          <h2 id="age-h" className="section-title">How old is your child?</h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {ages.map(({ g, count, pic }, i) => {
              const look = ageLook(g.slug);
              return (
                <li key={g.slug} className={ages.length % 2 === 1 && i === ages.length - 1 ? "col-span-2 sm:col-span-1" : ""}>
                  <Link href={`/age/${g.slug}`} className={`group flex h-full flex-col justify-between overflow-hidden rounded-3xl p-4 transition-transform duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-safe:hover:-translate-y-1 sm:p-5 ${look.tile}`}>
                    <span>
                      <span className="block font-heading text-2xl font-bold leading-none text-ink sm:text-[1.75rem]">{g.short}</span>
                      <span className="mt-1.5 block text-sm font-medium text-ink-soft">years · {count} {count === 1 ? "toy" : "toys"}</span>
                    </span>
                    {pic && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={optimizeImage(pic.image, 384)} srcSet={imageSrcSet(pic.image, [256, 384])} sizes="(min-width: 1024px) 18vw, 42vw" alt="" width={300} height={300} loading="lazy" decoding="async"
                        className="mx-auto mt-3 aspect-square w-full max-w-[180px] object-cover mix-blend-multiply transition-transform duration-500 motion-safe:group-hover:scale-105" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* 3. Why us */}
      <section aria-labelledby="why-h" className="container-x pt-16 sm:pt-24">
        <h2 id="why-h" className="section-title">Why {brand.name}?</h2>
        <ul className="mt-6 grid gap-x-8 gap-y-7 sm:mt-8 sm:grid-cols-2 lg:grid-cols-4">
          {REASONS.map(({ Icon, tile, title, text }) => (
            <li key={title} className="flex gap-4 lg:block">
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-ink ${tile}`}><Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" /></span>
              <div className="lg:mt-4">
                <h3 className="font-heading text-lg font-semibold leading-tight">{title}</h3>
                <p className="mt-1.5 max-w-[34ch] text-[15px] leading-6 text-ink-soft">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. Our story */}
      <section aria-labelledby="story-h" className="container-x pt-16 sm:pt-24">
        <div className={`rounded-[1.75rem] bg-accent sm:rounded-[2.25rem] ${FOUNDER_PHOTO ? "grid overflow-hidden lg:grid-cols-2" : ""}`}>
          {FOUNDER_PHOTO && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={optimizeImage(FOUNDER_PHOTO, 828)} srcSet={imageSrcSet(FOUNDER_PHOTO, [640, 828, 1200])} sizes="(min-width: 1024px) 50vw, 100vw" alt={founder.name ? `${founder.name}, founder of ${brand.name}` : `The founder of ${brand.name}`}
              width={1000} height={1000} loading="lazy" decoding="async" className="aspect-[5/4] h-full w-full object-cover lg:aspect-auto" />
          )}
          <div className={`px-6 py-10 sm:px-12 sm:py-16 ${FOUNDER_PHOTO ? "self-center" : "mx-auto max-w-3xl text-center"}`}>
            <h2 id="story-h" className="section-title">Less screen time. More wonder time.</h2>
            <p className="mt-5 text-base leading-8 text-ink-soft sm:text-lg">
              {founder.story ?? <>{brand.name} started with a simple idea: children don&rsquo;t need more toys, they need better ones. So we keep our shelf small and choose each toy for the play it invites.</>}
            </p>
            {founder.story && founder.name && <p className="mt-4 font-heading text-lg font-semibold">{founder.name}, founder</p>}
            <div className={`mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 ${FOUNDER_PHOTO ? "" : "justify-center"}`}>
              <Link href="/info#about" className="btn btn-outline">Our story</Link>
              <Link href="/learn" className="link-arrow min-h-[44px]">Guides for parents</Link>
            </div>
            {/* {(!FOUNDER_PHOTO || !founder.story) && <OwnerNote className="mt-6 text-left">founder photo (public/banners/founder.jpg, 1600 × 1600 px) and your story in lib/business.ts.</OwnerNote>} */}
          </div>
        </div>
      </section>

      {/* Only appears with real reviews or real customer photos */}
      {(gallery.length > 0 || reviews.length > 0) && (
        <section aria-labelledby="fam-h" className="container-x pt-16 sm:pt-24">
          <h2 id="fam-h" className="section-title">From our families</h2>
          {gallery.length > 0 && (
            <ul className="mt-8 columns-2 gap-4 sm:gap-6 lg:columns-3">
              {gallery.map((p, i) => (
                <li key={p.src + i} className="mb-4 break-inside-avoid overflow-hidden rounded-2xl sm:mb-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={optimizeImage(p.src, 700)} alt={p.alt} loading="lazy" decoding="async" className="block h-auto w-full" />
                </li>
              ))}
            </ul>
          )}
          {reviews.length > 0 && (
            <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((r) => (
                <li key={r.id} className="flex flex-col rounded-3xl border border-line bg-surface p-6">
                  <Stars value={r.rating} className="text-lg" />
                  {r.title && <p className="mt-3 font-heading text-lg font-semibold">{r.title}</p>}
                  <blockquote className="mb-5 mt-2 line-clamp-5 text-[15px] leading-7 text-ink-soft">{r.body}</blockquote>
                  <p className="mt-auto border-t border-line pt-4 text-sm text-muted">
                    <b className="font-semibold text-ink">{r.authorName}</b> on <Link href={`/products/${r.product.slug}`} className="underline underline-offset-4 hover:text-primary">{r.product.name}</Link>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}
