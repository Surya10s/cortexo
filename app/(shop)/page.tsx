import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Baby, BookOpen, Puzzle, Truck } from "lucide-react";
import { getArticles, getHomeData, type CardProduct } from "@/lib/data";
import { AGE_GROUPS, SKILLS, matchesAgeGroup } from "@/lib/taxonomy";
import { HERO_PHOTOS, type HeroPhoto } from "@/lib/banners";
import { optimizeImage } from "@/lib/image";
import { FREE_SHIPPING_ABOVE_PAISE, formatINR } from "@/lib/constants";
import { ageLook, skillLook } from "@/lib/brandVisuals";
import { brand } from "@/theme/theme.config";
import Hero from "@/components/Hero";
import ProductCard, { type CardBadge } from "@/components/ProductCard";
import Stars from "@/components/Stars";

export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache

export const metadata: Metadata = {
  title: { absolute: `${brand.name}: Educational toys, Montessori & STEM learning toys for kids` },
  description: "Educational toys for every age and stage. Shop Montessori, STEM and brain-development toys, each with clear guidance on what your child learns and how to play.",
  alternates: { canonical: "/" },
};

const gap = "mt-20 sm:mt-28";
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Section heading: title, optional one-line intro, optional link on the right. */
function Heading({ id, title, sub, href, linkLabel = "View all" }: { id: string; title: string; sub?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 sm:mb-10">
      <div className="min-w-0">
        <h2 id={id} className="section-title">{title}</h2>
        {sub && <p className="lede mt-3">{sub}</p>}
      </div>
      {href && <Link href={href} className="link-arrow shrink-0">{linkLabel}</Link>}
    </div>
  );
}

function Grid({ products, badge, first = false }: { products: CardProduct[]; badge?: CardBadge; first?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
      {products.map((p, i) => <ProductCard key={p.id} product={p} badge={badge} priority={first && i < 2} />)}
    </div>
  );
}

export default async function Home() {
  const d = await getHomeData();
  const articles = (await getArticles()).slice(0, 3);

  // Everything we know about, newest first and without repeats: used for hero frames and age-card pictures.
  const pool = [...d.featured, ...d.bestSellers, ...d.latest].filter((p, i, a) => a.findIndex((x) => x.id === p.id) === i);
  const heroPhotos: HeroPhoto[] = [
    ...HERO_PHOTOS,
    ...pool.map((p) => ({ src: p.image, alt: p.imageAlt || p.name })),
  ].slice(0, 3);

  // Each age card shows a different toy, preferring one that starts within that age band.
  const used = new Set<string>();
  const ages = AGE_GROUPS.map((g) => {
    const fits = pool.filter((p) => matchesAgeGroup(p.ageMinMonths, p.ageMaxMonths, g) && !used.has(p.id));
    const inBand = (p: CardProduct) => (p.ageMinMonths ?? 0) >= g.minMonths && (g.maxMonths === null || (p.ageMinMonths ?? 0) < g.maxMonths);
    const pic = fits.find(inBand) ?? fits[0];
    if (pic) used.add(pic.id);
    return { g, count: d.counts?.ages?.[g.slug] ?? 0, pic };
  }).filter((a) => a.count > 0);
  const skills = SKILLS.filter((s) => (d.counts?.skills?.[s.slug] ?? 0) > 0);
  const hasBestsellers = d.bestSellers.length > 0;
  // Whole rows only (4 per row on desktop), so a section never ends with a lonely card.
  const rows = <T,>(list: T[]) => (list.length >= 4 ? list.slice(0, Math.min(8, list.length - (list.length % 4))) : list);
  const picks = rows(hasBestsellers ? d.bestSellers : d.featured.length >= 4 ? d.featured : pool);
  const recent = d.latest.filter((p) => !picks.slice(0, 4).some((x) => x.id === p.id)).slice(0, 4);

  const reasons = [
    { Icon: Puzzle, title: "Chosen one by one", text: "We keep a small range on purpose. Every toy earns its place with a clear way to help children learn." },
    { Icon: Baby, title: "Matched to age and stage", text: "Each toy shows the age it suits and the skills it practises, so you can pick with confidence." },
    { Icon: BadgeCheck, title: "Honest product pages", text: "What is in the box, how to play and safety notes, written plainly with no inflated claims." },
    { Icon: Truck, title: "Simple, secure shopping", text: `Free shipping above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}, easy returns and UPI, card or net-banking checkout.` },
  ];

  return (
    <>
      {/* 1. Hero */}
      <Hero photos={heroPhotos} />

      {/* 2. Shop by age */}
      {ages.length > 0 && (
        <section id="shop-by-age" aria-labelledby="age-h" className={`container-x ${gap} scroll-mt-24`}>
          <Heading id="age-h" title="Shop by age" sub="Find toys that fit where your child is right now, and what comes next." />
          <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {ages.map(({ g, count, pic }) => {
              const look = ageLook(g.slug);
              return (
                <li key={g.slug} className="w-[68%] shrink-0 snap-start sm:w-auto">
                  <Link href={`/age/${g.slug}`} className={`group relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-3xl p-5 ${look.tile} ${look.text} focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2`}>
                    <span className="font-heading text-2xl font-extrabold tracking-[-0.01em]">{g.label}</span>
                    <span className={`mt-1.5 text-sm leading-snug ${look.sub}`}>{look.blurb}</span>
                    <span className={`mt-3 text-[13px] font-semibold ${look.sub}`}>{plural(count, "toy")}</span>
                    {/* The age's shape in its colour, with a toy for that age in a white frame of the same shape */}
                    <span aria-hidden="true" className="relative mt-auto block aspect-square w-[80%] self-end">
                      <span className={`absolute inset-0 translate-x-3 translate-y-3 ${look.shape} ${look.shapeClass}`} />
                      <span className={`absolute inset-0 overflow-hidden bg-surface ${look.shapeClass} transition-transform duration-500 motion-safe:group-hover:-translate-y-1`}>
                        {pic && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={optimizeImage(pic.image, 400)} alt="" width={400} height={400} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                        )}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* 3. Bestsellers */}
      {picks.length > 0 && (
        <section aria-labelledby="best-h" className={`container-x ${gap}`}>
          <Heading id="best-h" title={hasBestsellers ? "Bestsellers" : "Our favourites"}
            sub={hasBestsellers ? "The toys families come back for." : "Toys we would happily give to children we love."}
            href={hasBestsellers ? "/shop?sort=bestselling" : "/shop"} />
          <Grid products={picks} badge={hasBestsellers ? "Bestseller" : undefined} first />
        </section>
      )}

      {/* 4. Why parents choose us */}
      <section aria-labelledby="why-h" className={`container-x ${gap}`}>
        <div className="rounded-[2rem] border border-line bg-surface p-6 sm:p-10 lg:p-14">
          <h2 id="why-h" className="section-title max-w-[18ch]">Why parents choose {brand.name}</h2>
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
            {reasons.map(({ Icon, title, text }) => (
              <li key={title}>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint text-success"><Icon className="h-6 w-6" aria-hidden="true" /></span>
                <h3 className="card-title mt-4">{title}</h3>
                <p className="mt-2 text-[15px] leading-7 text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Learning through play: shop by skill */}
      {skills.length > 0 && (
        <section aria-labelledby="skill-h" className={`container-x ${gap}`}>
          <Heading id="skill-h" title="Learning through play"
            sub="Every toy is tagged with the skills it practises. Start with the one you want to encourage." />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3">
            {skills.map((s) => {
              const { Icon, tile, icon } = skillLook(s.slug);
              const n = d.counts?.skills?.[s.slug] ?? 0;
              return (
                <li key={s.slug}>
                  <Link href={`/skills/${s.slug}`} className="group flex h-full items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-primary/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:p-5">
                    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${tile} ${icon} transition-transform duration-300 motion-safe:group-hover:rotate-[-6deg]`}><Icon className="h-6 w-6" aria-hidden="true" /></span>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold leading-snug text-ink">{s.label}</span>
                      <span className="mt-0.5 block text-[13px] text-muted">{plural(n, "toy")}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* 6. Screen-free play */}
      <section aria-labelledby="screen-h" className={`container-x ${gap}`}>
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-12 text-on-primary sm:px-12 sm:py-16 lg:px-16">
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 right-[-2rem] hidden h-56 w-80 sm:block">
            <span className="absolute bottom-0 right-24 h-40 w-40 bg-secondary shape-arch" />
            <span className="absolute bottom-0 right-0 h-28 w-28 bg-accent shape-quarter-l" />
            <span className="absolute bottom-44 right-36 h-14 w-14 rounded-full bg-sun" />
          </div>
          <div className="relative max-w-xl">
            <h2 id="screen-h" className="font-heading text-[2rem] font-extrabold leading-[1.05] tracking-[-0.015em] sm:text-5xl">Hands busy. Screens off.</h2>
            <p className="mt-5 text-base leading-7 text-on-primary/85 sm:text-lg sm:leading-8">
              Our toys are made to be held, built, sorted and shared. Nothing flashes or plays by itself:
              the child does the thinking, and that is where the learning happens.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-accent px-7">Find a screen-free toy</Link>
              {articles.length > 0 && (
                <Link href="/learn" className="btn border border-on-primary/30 px-6 text-on-primary hover:border-on-primary">
                  <BookOpen className="h-[18px] w-[18px]" aria-hidden="true" />Guides for parents
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Featured collections */}
      {d.collections.length > 0 && (
        <section aria-labelledby="col-h" className={`container-x ${gap}`}>
          <Heading id="col-h" title="Featured collections" href="/collections" linkLabel="All collections" />
          <ul className={`grid gap-4 ${d.collections.length > 1 ? "md:grid-cols-2" : ""}`}>
            {d.collections.slice(0, 2).map((c, ci) => {
              const wide = d.collections.length === 1;
              return (
              <li key={c.id}>
                <Link href={`/collections/${c.slug}`} className={`group grid h-full gap-6 rounded-3xl p-6 transition-colors sm:p-8 ${wide ? "lg:grid-cols-[1fr_1.4fr] lg:items-center lg:gap-10 lg:p-10" : ""} ${ci % 2 ? "bg-mint" : "bg-butter"} focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2`}>
                  <div className="flex flex-col">
                    <h3 className="font-heading text-2xl font-extrabold tracking-[-0.01em] text-ink sm:text-[2rem]">{c.name}</h3>
                    {c.tagline && <p className="mt-2 max-w-[48ch] text-[15px] leading-7 text-ink-soft">{c.tagline}</p>}
                    <span className="link-arrow mt-6">Shop the collection</span>
                  </div>
                  <ul className={`grid gap-3 ${wide ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`} aria-hidden="true">
                    {c.products.slice(0, wide ? 4 : 3).map((p) => (
                      <li key={p.id} className="aspect-square overflow-hidden rounded-2xl bg-surface">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={optimizeImage(p.image, 300)} alt="" width={300} height={300} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
                      </li>
                    ))}
                  </ul>
                </Link>
              </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* 8. Parent reviews */}
      {d.testimonials.length > 0 && (
        <section aria-labelledby="rev-h" className={`container-x ${gap}`}>
          <Heading id="rev-h" title="What parents say" sub="From verified purchases only." />
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {d.testimonials.slice(0, 3).map((r) => (
              <li key={r.id} className="flex flex-col rounded-3xl border border-line bg-surface p-6 sm:p-7">
                <Stars value={r.rating} className="text-lg" />
                {r.title && <p className="card-title mt-4">{r.title}</p>}
                <blockquote className="mb-6 mt-2 line-clamp-5 text-[15px] leading-7 text-ink-soft">{r.body}</blockquote>
                <div className="mt-auto flex items-center gap-3 border-t border-line pt-5">
                  <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sky font-heading text-base font-bold text-primary">{r.authorName.trim().charAt(0).toUpperCase()}</span>
                  <span className="min-w-0 text-sm">
                    <b className="block font-semibold text-ink">{r.authorName}</b>
                    <Link href={`/products/${r.product.slug}`} className="block truncate text-muted hover:text-primary">{r.product.name}</Link>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 9. Recently added */}
      {recent.length > 0 && (
        <section aria-labelledby="new-h" className={`container-x ${gap} mb-4`}>
          <Heading id="new-h" title="Recently added" href="/shop?sort=new" linkLabel="All new toys" />
          <Grid products={recent} badge="New" />
        </section>
      )}
    </>
  );
}
