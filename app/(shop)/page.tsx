import type { Metadata } from "next";
import Link from "next/link";
import { getArticles, getHomeData } from "@/lib/data";
import { AGE_GROUPS } from "@/lib/taxonomy";
import { HERO_BANNERS } from "@/lib/banners";
import { optimizeImage, imageSrcSet } from "@/lib/image";
import { FREE_SHIPPING_ABOVE_PAISE, formatINR } from "@/lib/constants";
import { brand } from "@/theme/theme.config";
import HeroCarousel, { type HeroSlide } from "@/components/HeroCarousel";
import ProductRail from "@/components/ProductRail";
import ProductCard from "@/components/ProductCard";
import Stars from "@/components/Stars";
import { ReturnIcon, ShieldIcon, TruckIcon } from "@/components/Icons";

export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache

export const metadata: Metadata = {
  title: { absolute: `${brand.name}: Educational toys, Montessori & STEM learning toys for kids` },
  description: "Educational toys for every age and stage. Shop Montessori, STEM and brain-development toys, each with clear guidance on what your child learns and how to play.",
  alternates: { canonical: "/" },
};

const BUDGETS = [
  { label: "Under ₹500", q: "?max=500" },
  { label: "₹500 – ₹1,000", q: "?min=500&max=1000" },
  { label: "₹1,000 – ₹2,000", q: "?min=1000&max=2000" },
  { label: "Above ₹2,000", q: "?min=2000" },
];
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const gap = "mt-16 sm:mt-24";
const ring = "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";

/** Section header: small label, title, optional "view all" link on the right. */
function Heading({ id, eyebrow, title, sub, href, linkLabel = "View all" }: { id: string; eyebrow?: string; title: string; sub?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-6">
      <div className="min-w-0">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>}
        <h2 id={id} className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">{title}</h2>
        {sub && <p className="mt-2 max-w-xl text-ink-soft">{sub}</p>}
      </div>
      {href && (
        <Link href={href} className={`group hidden shrink-0 items-center gap-1.5 rounded-full border border-ink/10 px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white sm:inline-flex ${ring}`}>
          {linkLabel} <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
        </Link>
      )}
    </div>
  );
}

export default async function Home() {
  const d = await getHomeData();
  const articles = (await getArticles()).slice(0, 3);
const grid = {
  backgroundImage: "linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px)",
  backgroundSize: "56px 56px",
} as const;
  // Hero slides: custom banners from lib/banners.ts, otherwise featured + newest products.
  const pool = [...d.featured, ...d.latest].filter((p, i, a) => a.findIndex((x) => x.id === p.id) === i).slice(0, 4);
  const slides: HeroSlide[] = HERO_BANNERS.length
    ? HERO_BANNERS
    : pool.length
      ? pool.map((p) => ({
        id: p.id,
        eyebrow: p.isFeatured ? "Handpicked favourite" : "New discovery",
        title: p.name,
        text: p.shortDescription || undefined,
        price: formatINR(p.price),
        image: p.image,
        imageAlt: p.imageAlt || p.name,
        cta: { label: "Shop now", href: `/products/${p.slug}` },
        cta2: { label: "Explore all toys", href: "/shop" },
      }))
      : [{
        id: "welcome", eyebrow: "A world of playful learning", title: "Big learning begins with little moments.",
        text: "Discover educational toys that spark curiosity, inspire creativity and help little minds grow.",
        cta: { label: "Explore toys", href: "/shop" },
      }];

  const picks = d.bestSellers.length ? d.bestSellers : d.featured;
  const perks = [
    { Icon: TruckIcon, title: "Free shipping", text: `On orders above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}` },
    { Icon: ReturnIcon, title: "Easy returns", text: "Hassle-free return policy", href: "/info#returns" },
    { Icon: ShieldIcon, title: "Secure checkout", text: "UPI, cards & net banking" },
    { Icon: ShieldIcon, title: "Age-matched & safe", text: "Safety info on every toy" },
  ];

  return (
    <>
      {/* ───────────── 1. Hero ───────────── */}
      <div className="container-x pt-4 sm:pt-6"><HeroCarousel slides={slides} /></div>

      {/* ───────────── 2. Trust strip ───────────── */}
      <section aria-label="Why shop with us" className="container-x mt-6">
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink/[0.07] bg-ink/[0.07] lg:grid-cols-4">
          {perks.map(({ Icon, title, text, href }) => {
            const body = (
              <>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink/[0.04] text-ink"><Icon className="h-5 w-5" /></span>
                <span className="min-w-0">
                  <b className="block text-sm font-semibold text-ink">{title}</b>
                  <span className="block truncate text-xs text-muted">{text}</span>
                </span>
              </>
            );
            return (
              <li key={title} className="bg-canvas">
                {href
                  ? <Link href={href} className={`flex items-center gap-3 p-4 transition-colors hover:bg-ink/[0.02] sm:p-5 ${ring}`}>{body}</Link>
                  : <div className="flex items-center gap-3 p-4 sm:p-5">{body}</div>}
              </li>
            );
          })}
        </ul>
      </section>

      {/* ───────────── 3. Categories ───────────── */}
            {d.categories.length > 0 && (
        <section aria-labelledby="shop-by-category" className={`container-x ${gap}`}>
          <Heading id="shop-by-category" eyebrow="Little minds, big possibilities" title="Explore by category" href="/shop" />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {d.categories.map((c, idx) => (
              <li key={c.id}>
                <Link href={`/category/${c.slug}`} className="group relative flex aspect-square flex-col justify-between overflow-hidden rounded-2xl bg-ink p-3.5 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
                  {c.image ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={optimizeImage(c.image, 500)} srcSet={imageSrcSet(c.image, [260, 500, 700])} sizes="(min-width:1024px) 16vw, (min-width:640px) 30vw, 46vw" alt="" width={500} height={500} loading="lazy" decoding="async"
                        className="absolute inset-0 h-full w-full object-cover opacity-60 transition duration-700 group-hover:scale-105 group-hover:opacity-75" />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                    </>
                  ) : <div className="absolute inset-0" style={grid} aria-hidden="true" />}
                  <div className="relative flex items-start justify-between">
                    <span className="text-xs text-white/60">{String(idx + 1).padStart(2, "0")}</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/30 transition group-hover:bg-surface group-hover:text-ink" aria-hidden="true">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M8 7h9v9" /></svg>
                    </span>
                  </div>
                  <h3 className="relative line-clamp-3 font-heading text-[15px] font-semibold leading-tight tracking-tight sm:text-base">{c.name}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ───────────── 4. Best sellers ───────────── */}
      <ProductRail id="picks" eyebrow="Best sellers" title="Most loved by families" products={picks} href="/shop?sort=bestselling" priorityFirst />

      {/* ───────────── 5. Shop by age & budget ───────────── */}
      <section aria-labelledby="find-h" className={`container-x ${gap}`}>
        <Heading id="find-h" eyebrow="Gift finder" title="Find the right toy, fast" />
        <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-3xl border border-ink/[0.07] p-5 sm:p-7">
            <h3 className="text-sm font-semibold text-ink">By age</h3>
            <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {AGE_GROUPS.map((a) => {
                const count = d.counts?.ages?.[a.slug] ?? 0;
                return (
                  <li key={a.slug}>
                    <Link href={`/age/${a.slug}`} className={`group flex h-full items-center justify-between gap-2 rounded-2xl bg-ink/[0.03] px-4 py-4 transition-colors hover:bg-ink hover:text-white ${ring}`}>
                      <span>
                        <span className="block font-heading text-lg font-semibold leading-none tracking-[-0.02em]">{a.label}</span>
                        <span className="mt-1.5 block text-xs text-muted transition-colors group-hover:text-white/60">{count ? plural(count, "toy") : "years"}</span>
                      </span>
                      <span aria-hidden="true" className="opacity-0 transition-opacity group-hover:opacity-100">→</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="rounded-3xl border border-ink/[0.07] p-5 sm:p-7">
            <h3 className="text-sm font-semibold text-ink">By budget</h3>
            <ul className="mt-4 grid gap-2.5">
              {BUDGETS.map((b) => (
                <li key={b.label}>
                  <Link href={`/shop${b.q}`} className={`group flex items-center justify-between rounded-2xl bg-ink/[0.03] px-4 py-3.5 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white ${ring}`}>
                    {b.label}
                    <span aria-hidden="true" className="opacity-0 transition-opacity group-hover:opacity-100">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ───────────── 6. New arrivals ───────────── */}
      {d.latest.length > 0 && (
        <section aria-labelledby="new-h" className={`container-x ${gap}`}>
          <Heading id="new-h" eyebrow="Just in" title="New arrivals" href="/shop?sort=new" />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {d.latest.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          <div className="mt-10 flex justify-center">
            <Link href="/shop?sort=new" className={`rounded-full border border-ink/10 px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white ${ring}`}>See all new toys</Link>
          </div>
        </section>
      )}

      {/* ───────────── 7. Collections (max 2) ───────────── */}
      {d.collections.slice(0, 2).map((c) => (
        <section key={c.id} aria-labelledby={`col-${c.id}`} className={`container-x ${gap}`}>
          <Heading id={`col-${c.id}`} eyebrow="Collection" title={c.name} sub={c.tagline || undefined} href={`/collections/${c.slug}`} linkLabel="Shop collection" />
          <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible">
            {c.products.slice(0, 4).map((p) => <div key={p.id} className="w-[62%] shrink-0 snap-start sm:w-[36%] lg:w-auto"><ProductCard product={p} /></div>)}
          </div>
        </section>
      ))}

      {/* ───────────── 8. Top rated ───────────── */}
      <ProductRail id="fav" eyebrow="Top rated" title="Parent-approved favourites" subtitle="Our highest-rated toys, based on verified purchase reviews." products={d.favourites} href="/shop?sort=rating" />

      {/* ───────────── 9. Reviews ───────────── */}
      {d.testimonials.length > 0 && (
        <section aria-labelledby="rev-h" className={`container-x ${gap}`}>
          <Heading id="rev-h" eyebrow="Verified buyers" title="What parents say" />
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {d.testimonials.slice(0, 3).map((r) => (
              <li key={r.id} className="flex flex-col rounded-3xl border border-ink/[0.07] p-6">
                <Stars value={r.rating} />
                {r.title && <p className="mt-4 font-heading text-lg font-semibold tracking-[-0.01em] text-ink">{r.title}</p>}
                <p className="mb-6 mt-2 line-clamp-5 text-[15px] leading-7 text-ink-soft">{r.body}</p>
                <div className="mt-auto flex items-center gap-3 border-t border-ink/[0.07] pt-5">
                  <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-sm font-semibold text-white">{r.authorName.trim().charAt(0).toUpperCase()}</span>
                  <span className="min-w-0 text-xs">
                    <b className="block text-sm text-ink">{r.authorName}</b>
                    <Link href={`/products/${r.product.slug}`} className="block truncate text-muted hover:text-primary">{r.product.name}</Link>
                  </span>
                  <span className="ml-auto shrink-0 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">✓ Verified</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ───────────── 10. Guides ───────────── */}
      {articles.length > 0 && (
        <section aria-labelledby="learn-h" className={`container-x ${gap} mb-8`}>
          <Heading id="learn-h" eyebrow="Learning hub" title="Guides for parents" href="/learn" linkLabel="All guides" />
          <ul className="grid gap-4 md:grid-cols-3">
            {articles.map((a) => (
              <li key={a.slug}>
                <Link href={`/learn/${a.slug}`} className={`group flex h-full flex-col rounded-3xl bg-ink/[0.03] p-6 transition-colors hover:bg-ink/[0.06] ${ring}`}>
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">{a.topic ?? "Guide"}</span>
                  <span className="mt-3 block font-heading text-xl font-semibold leading-snug tracking-[-0.02em] text-ink">{a.title}</span>
                  <span className="mt-2 line-clamp-3 block text-sm leading-6 text-ink-soft">{a.excerpt}</span>
                  <span className="mt-auto flex items-center justify-between pt-6 text-sm text-muted">
                    {a.minutes} min read
                    <span aria-hidden="true" className="text-ink transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}