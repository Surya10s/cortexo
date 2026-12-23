import type { Metadata } from "next";
import Link from "next/link";
import { getArticles, getHomeData, getShelf, type ShelfToy } from "@/lib/data";
import { AGE_GROUPS, SKILLS, matchesAgeGroup } from "@/lib/taxonomy";
import { COMMUNITY_PHOTOS } from "@/lib/banners";
import { imageSrcSet, optimizeImage } from "@/lib/image";
import { ageLook } from "@/lib/brandVisuals";
import { brand } from "@/theme/theme.config";
import Agenda from "@/components/Agenda";
import BirthdayFinder from "@/components/BirthdayFinder";
import GoodToKnow from "@/components/GoodToKnow";
import Hero from "@/components/Hero";
import ProductCard, { type CardBadge } from "@/components/ProductCard";
import PromiseStrip from "@/components/PromiseStrip";
import Stars from "@/components/Stars";

export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache

export const metadata: Metadata = {
  title: { absolute: `${brand.name}: Thoughtfully chosen educational toys for ages 0 to 12` },
  description: "A small, carefully chosen collection of educational toys for children aged 0 to 12. Each toy shows the age it suits, what it helps practise and how to play.",
  alternates: { canonical: "/" },
};

/** Shop by skill: each picture sits in one shape-sorter shape. */
const SKILL_SHAPES = ["shape-circle bg-sky", "shape-arch bg-blush", "shape-leaf bg-butter", "shape-square bg-mint"];

type AgeGroup = (typeof AGE_GROUPS)[number];

// Products that still show the "photo coming soon" placeholder are never used as decorative pictures.
const hasPhoto = (p: { image: string }) => Boolean(p.image) && !p.image.includes("coming-soon");

const startsInBand = (p: ShelfToy, g: AgeGroup) => {
  const from = p.ageMinMonths ?? 0;
  return from >= g.minMonths && (g.maxMonths === null || from < g.maxMonths);
};

/** Gives each age card a different toy. Toys that start within a band are placed first, so one age never takes a better match from another. */
function pickAgePictures(groups: AgeGroup[], toys: ShelfToy[]) {
  const picks = new Map<string, ShelfToy>();
  const used = new Set<string>();
  for (const strict of [true, false]) {
    for (const g of groups) {
      if (picks.has(g.slug)) continue;
      const pic = toys.find((p) => !used.has(p.id) && matchesAgeGroup(p.ageMinMonths, p.ageMaxMonths, g) && (!strict || startsInBand(p, g)));
      if (!pic) continue;
      picks.set(g.slug, pic);
      used.add(pic.id);
    }
  }
  return { picks, used };
}

export default async function Home() {
  const [d, shelf, articles] = await Promise.all([getHomeData(), getShelf(), getArticles()]);
  const pool = [...d.featured, ...d.bestSellers, ...d.latest].filter((p, i, a) => a.findIndex((x) => x.id === p.id) === i);
  const pictured = shelf.filter(hasPhoto);

  // Featured: bestsellers once there are real sales, otherwise the products you mark as featured,
  // otherwise everything we have, with photographed toys first. Trimmed to full rows of four.
  const hasBestsellers = d.bestSellers.length >= 4;
  const source = hasBestsellers ? d.bestSellers : d.featured.length >= 4 ? d.featured : [...pool.filter(hasPhoto), ...pool.filter((p) => !hasPhoto(p))];
  const featured = source.length >= 4 ? source.slice(0, Math.min(8, source.length - (source.length % 4))) : source;
  const badge: CardBadge | undefined = hasBestsellers ? "Bestseller" : undefined;

  // Shop by age: only ages that have toys.
  const countFor = (g: AgeGroup) => d.counts?.ages?.[g.slug] ?? 0;
  const ageGroups = AGE_GROUPS.filter((g) => countFor(g) > 0);
  const { picks, used } = pickAgePictures(ageGroups, pictured);

  // Hero shapes: two toys that are not on the age cards, when there are enough.
  const spare = [...pictured.filter((p) => !used.has(p.id)), ...pictured.filter((p) => used.has(p.id))];
  const heroToys = spare.slice(0, 2);

  // Shop by skill: the four skills with the most toys, each with a different picture.
  const shown = new Set(heroToys.map((p) => p.id));
  const plays = SKILLS.map((s) => ({ s, count: d.counts?.skills?.[s.slug] ?? 0 })).filter((x) => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 4)
    .flatMap(({ s, count }) => {
      const pic = spare.find((p) => p.skills.includes(s.slug) && !shown.has(p.id)) ?? spare.find((p) => p.skills.includes(s.slug));
      if (!pic) return [];
      shown.add(pic.id);
      return [{ s, count, pic }];
    });

  const gallery = COMMUNITY_PHOTOS.length >= 3 ? COMMUNITY_PHOTOS : [];
  const reviews = d.testimonials.slice(0, 3);

  return (
    <>
      <Hero toys={heroToys} />
      <div className="container-x"><PromiseStrip className="border-y border-line py-3 sm:py-4" /></div>

      {/* 1. Shop by age: birthday finder, then the age cards */}
      {ageGroups.length > 0 && (
        <section id="shop-by-age" aria-labelledby="age-h" className="container-x scroll-mt-24 pt-12 sm:pt-16">
          <h2 id="age-h" className="section-title">How old is your child?</h2>
          <div className="mt-6 sm:mt-8">
            <BirthdayFinder counts={d.counts?.ages ?? {}}
              toys={pictured.filter((p) => p.stock > 0).map((p) => ({ id: p.id, slug: p.slug, name: p.name, image: p.image, min: p.ageMinMonths, max: p.ageMaxMonths }))} />
          </div>
          <h3 className="mt-9 font-heading text-xl font-semibold sm:mt-11">Or pick an age</h3>
          <ul className={`mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 ${ageGroups.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
            {ageGroups.map((g, i) => {
              const count = countFor(g);
              const pic = picks.get(g.slug);
              const aloneOnRow = ageGroups.length % 2 === 1 && i === ageGroups.length - 1;
              return (
                <li key={g.slug} className={aloneOnRow ? "col-span-2 sm:col-span-1" : ""}>
                  <Link href={`/age/${g.slug}`} className={`group flex h-full flex-col justify-between overflow-hidden rounded-3xl p-4 transition-transform duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-safe:hover:-translate-y-1 sm:p-5 ${ageLook(g.slug).tile}`}>
                    <span>
                      <span className="block font-heading text-2xl font-bold leading-none text-ink sm:text-[1.75rem]">{g.short}</span>{" "}
                      <span className="mt-1.5 block text-sm font-medium text-ink-soft">years · {count} {count === 1 ? "toy" : "toys"}</span>
                    </span>
                    {pic && (
                      <span className="shape-arch mx-auto -mb-4 mt-5 block w-full max-w-[210px] overflow-hidden bg-surface sm:-mb-5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={optimizeImage(pic.image, 384)} srcSet={imageSrcSet(pic.image, [256, 384])} sizes="180px" alt="" width={300} height={300} loading="lazy" decoding="async"
                          className="aspect-square w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* 2. Featured toys */}
      {featured.length > 0 && (
        <section aria-labelledby="feat-h" className="container-x pt-16 sm:pt-24">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h2 id="feat-h" className="section-title">{hasBestsellers ? "Our bestsellers" : "Toys to start with"}</h2>
            <Link href="/shop" className="link-arrow min-h-[44px]">See all toys</Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-9 sm:mt-8 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4">
            {featured.map((p) => <ProductCard key={p.id} product={p} badge={badge} />)}
          </div>
        </section>
      )}

      {/* 3. Shop by skill */}
      {plays.length === 4 && (
        <section aria-labelledby="skill-h" className="container-x pt-16 sm:pt-24">
          <h2 id="skill-h" className="section-title">Pick a skill to play with</h2>
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:mt-8 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">
            {plays.map(({ s, count, pic }, i) => (
              <li key={s.slug}>
                <Link href={`/skills/${s.slug}`} className="group block rounded-3xl text-center">
                  <span className={`block aspect-square overflow-hidden ${SKILL_SHAPES[i]}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={optimizeImage(pic.image, 384)} srcSet={imageSrcSet(pic.image, [256, 384, 640])} sizes="(min-width: 1024px) 270px, 45vw" alt="" width={384} height={384} loading="lazy" decoding="async"
                      className="h-full w-full object-cover mix-blend-multiply transition-transform duration-500 motion-safe:group-hover:scale-105" />
                  </span>
                  <span className="mt-4 block font-heading text-lg font-semibold leading-tight text-ink underline-offset-4 group-hover:underline sm:text-xl">{s.label.split(" & ")[0]}</span>
                  <span className="mt-1 block text-sm text-ink-soft">{count} {count === 1 ? "toy" : "toys"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 4. What we stand for */}
      <Agenda hasGuides={articles.length > 0} />

      {/* 5. Families: only appears with real reviews or real customer photos */}
      {(gallery.length > 0 || reviews.length > 0) && (
        <section aria-labelledby="fam-h" className="container-x pt-16 sm:pt-24">
          <h2 id="fam-h" className="section-title">From our families</h2>
          {reviews.length > 0 && (
            <ul className="mt-6 grid gap-4 sm:mt-8 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((r) => (
                <li key={r.id}>
                  <figure className="flex h-full flex-col rounded-3xl border border-line bg-surface p-6">
                    <Stars value={r.rating} className="text-lg" />
                    <blockquote className="mb-5 mt-3">
                      {r.title && <p className="mb-2 font-heading text-lg font-semibold">{r.title}</p>}
                      <p className="line-clamp-5 text-[15px] leading-7 text-ink-soft">{r.body}</p>
                    </blockquote>
                    <figcaption className="mt-auto border-t border-line pt-4 text-sm text-muted">
                      <b className="font-semibold text-ink">{r.authorName}</b> on <Link href={`/products/${r.product.slug}`} className="underline underline-offset-4 hover:text-primary">{r.product.name}</Link>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          )}
          {gallery.length > 0 && (
            <ul className="mt-8 columns-2 gap-4 sm:gap-6 lg:columns-3">
              {gallery.map((p, i) => (
                <li key={p.src + i} className="mb-4 break-inside-avoid overflow-hidden rounded-2xl sm:mb-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={optimizeImage(p.src, 640)} srcSet={imageSrcSet(p.src, [384, 640, 828])} sizes="(min-width: 1024px) 33vw, 50vw" alt={p.alt} loading="lazy" decoding="async" className="block h-auto w-full" />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* 6. Quick answers */}
      <GoodToKnow />

      {/* 7. Closing call to action. Keep this last: -mb-20 pulls the footer up against it. */}
      <section aria-labelledby="cta-h" className="-mb-20 mt-16 bg-blush py-16 text-center sm:mt-24 sm:py-24">
        <div className="container-x">
          <h2 id="cta-h" className="section-title mx-auto max-w-[18ch]">Ready for their next little discovery?</h2>
          <Link href="/shop" className="btn btn-primary mt-8 min-h-[56px] px-10 text-base">Shop all toys</Link>
        </div>
      </section>
    </>
  );
}
