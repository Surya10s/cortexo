import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductPage } from "@/lib/data";
import ReviewedBanner from "@/components/ReviewedBanner";
import AddToCart from "@/components/AddToCart";
import ProductGallery from "@/components/ProductGallery";
import ProductRail from "@/components/ProductRail";
import StickyBuyBar from "@/components/StickyBuyBar";
import Price from "@/components/Price";
import Stars from "@/components/Stars";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import WishlistButton from "@/components/WishlistButton";
import ShareButton from "@/components/ShareButton";
import ProductVideo from "@/components/ProductVideo";
import BoughtTogether from "@/components/BoughtTogether";
import { TrackOnView } from "@/components/Analytics";
import { BadgeCheck, Baby, Box, Lightbulb, RotateCcw, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { FREE_SHIPPING_ABOVE_PAISE, SHIPPING_FLAT_PAISE, formatINR } from "@/lib/constants";
import { AGE_GROUPS, SKILLS, ageLabel, matchesAgeGroup, skillBySlug } from "@/lib/taxonomy";
import { ageLook, skillLook } from "@/lib/brandVisuals";
import { parseFaqs, parseLabelled, parseList, parseSpecs, parseSteps, parseVideo } from "@/lib/productContent";
import { clip, faqLd, ogImage, productLd } from "@/lib/seo";

export const revalidate = 3600; // changes still show at once: every edit, payment and review refreshes the cache
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getProductPage((await params).slug);
  if (!page) return { title: "Product not found", robots: { index: false } };
  const p = page.product;
  const age = ageLabel(p.ageMinMonths, p.ageMaxMonths);
  const title = p.seoTitle?.trim() || (age ? `${p.name}: educational toy for ages ${age}` : p.name);
  const description = clip(p.seoDescription?.trim() || p.shortDescription || p.description);
  return {
    title, description,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { type: "website", title, description, url: `/products/${p.slug}`, images: ogImage(p.image) },
    twitter: { card: "summary_large_image", title, description, images: p.image ? [p.image] : undefined },
  };
}

/* ───────────────────────── Shared bits ───────────────────────── */

const ring = "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";

/** One collapsible question, styled for the blue FAQ band. Works without JavaScript. */
function Faq({ q, children, open = false }: { q: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-on-secondary/25">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded py-5 text-[17px] font-semibold text-on-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent [&::-webkit-details-marker]:hidden">
        {q}
        <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent text-lg text-primary transition-transform duration-300 group-open:rotate-45">+</span>
      </summary>
      <div className="pb-6 pr-12 text-[15px] leading-7 text-on-secondary/90">{children}</div>
    </details>
  );
}

/** Matches a benefit's label ("Fine motor & hand-eye coordination: ...") to a skill, for its icon and colour. */
const skillForLabel = (label?: string) => {
  const l = (label ?? "").toLowerCase();
  return SKILLS.find((s) => l && (s.label.toLowerCase() === l || l.startsWith(s.label.toLowerCase().split(" ")[0])));
};

/* ───────────────────────────── Page ───────────────────────────── */

export default async function ProductPage({ params }: Props) {
  const page = await getProductPage((await params).slug);
  if (!page) notFound();
  const { product: p, reviews, counts, similar, boughtTogether } = page;

  const inStock = p.stock > 0;
  const lowStock = inStock && p.stock <= 5;
  const age = ageLabel(p.ageMinMonths, p.ageMaxMonths);
  const ageGroup = AGE_GROUPS.find((g) => matchesAgeGroup(p.ageMinMonths, p.ageMaxMonths, g) && (p.ageMinMonths ?? 0) >= g.minMonths && (g.maxMonths === null || (p.ageMinMonths ?? 0) < g.maxMonths))
    ?? AGE_GROUPS.find((g) => matchesAgeGroup(p.ageMinMonths, p.ageMaxMonths, g));
  const skills = p.skills.map(skillBySlug).filter((s): s is NonNullable<typeof s> => !!s);
  const benefits = parseLabelled(p.benefits);
  const steps = parseSteps(p.howToPlay);
  const ideas = parseLabelled(p.playIdeas);
  const box = parseList(p.inTheBox);
  const faqs = parseFaqs(p.faqs);
  const specs = [
    ...(age ? ([["Recommended age", age]] as [string, string][]) : []),
    ...(p.materials?.trim() ? ([["Materials", p.materials.trim()]] as [string, string][]) : []),
    ...(p.dimensions?.trim() ? ([["Size", p.dimensions.trim()]] as [string, string][]) : []),
    ...parseSpecs(p.specs),
    ...(p.sku ? ([["SKU", p.sku]] as [string, string][]) : []),
  ];
  const video = parseVideo(p.videoUrl);
  const gallery = [{ url: p.image, alt: p.imageAlt?.trim() || (age ? `${p.name}, educational toy for ages ${age}` : p.name) }, ...p.images.map((i, n) => ({ url: i.url, alt: i.alt?.trim() || `${p.name}, photo ${n + 2}` }))];
  const paragraphs = p.description.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
  const crumbs = [{ name: "Shop", path: "/shop" }, ...(p.category ? [{ name: p.category.name, path: `/category/${p.category.slug}` }] : []), { name: p.name, path: `/products/${p.slug}` }];
  const togetherReal = boughtTogether.length > 0;
  const bundle = (togetherReal ? boughtTogether : similar.filter((s) => s.stock > 0).slice(0, 2)).map((c) => ({ id: c.id, slug: c.slug, name: c.name, price: c.price, image: c.image, stock: c.stock }));
  const freeShip = p.price > FREE_SHIPPING_ABOVE_PAISE;
  const look = ageGroup ? ageLook(ageGroup.slug) : null;
  const tints = ["bg-accent", "bg-mint", "bg-sky"];

  return (
    <div className="pb-28">
      <JsonLd data={[
        productLd({
          slug: p.slug, name: p.name, description: p.shortDescription || clip(p.description, 300), images: gallery.map((g) => g.url), sku: p.sku, brand: p.brand,
          price: p.price, inStock, avgRating: p.avgRating, reviewCount: p.reviewCount, ageMinMonths: p.ageMinMonths, ageMaxMonths: p.ageMaxMonths, materials: p.materials,
          freeShippingAbove: FREE_SHIPPING_ABOVE_PAISE, shippingFlat: SHIPPING_FLAT_PAISE, reviews,
        }),
        ...(faqs.length ? [faqLd(faqs)] : []),
      ]} />

      <TrackOnView event="view_item" items={[{ id: p.id, name: p.name, price: p.price, quantity: 1 }]} />
      <div className="container-x pt-6"><Breadcrumbs items={crumbs} /></div>

      {/* ───────────── Photos + buy box ───────────── */}
      <div className="container-x mt-6 grid items-start gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <div className="lg:sticky lg:top-28">
          <ProductGallery images={gallery} />
        </div>

        <div id="buy" className="scroll-mt-28">
          {age && (
            <Link href={ageGroup ? `/age/${ageGroup.slug}` : "/shop"} className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-sm font-bold ${look?.tile ?? "bg-accent"} ${look?.text ?? "text-primary"} ${ring}`}>
              <Baby className="h-4 w-4" aria-hidden="true" />Recommended for ages {age}
            </Link>
          )}
          <h1 className="mt-4 font-heading text-[2rem] font-bold leading-[1.08] sm:text-[2.6rem]">{p.name}</h1>

          {p.reviewCount > 0 && (
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink">
              <Stars value={p.avgRating} /> <b className="text-ink">{p.avgRating.toFixed(1)}</b>
              <span className="text-muted underline decoration-ink/20 underline-offset-4">{p.reviewCount} {p.reviewCount === 1 ? "review" : "reviews"}</span>
            </a>
          )}

          <div className="mt-5 text-primary"><Price price={p.price} mrp={p.mrp} large /></div>
          <p className="mt-1 text-sm text-muted">
            Inclusive of all taxes. {freeShip ? <span className="font-semibold text-success">This toy ships free.</span> : `Free shipping above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}.`}
          </p>

          {p.shortDescription && <p className="mt-5 text-[17px] leading-8 text-ink-soft">{p.shortDescription}</p>}

          {skills.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-semibold text-muted">Helps develop</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {skills.map((s) => {
                  const { Icon, tile, icon } = skillLook(s.slug);
                  return (
                    <li key={s.slug} className={`inline-flex min-h-[38px] items-center gap-2 rounded-full px-4 text-sm font-semibold text-ink ${tile}`}>
                      <Icon className={`h-4 w-4 ${icon}`} aria-hidden="true" />{s.label}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <p className={`mt-6 inline-flex items-center gap-2 text-sm font-semibold ${!inStock ? "text-danger" : lowStock ? "text-ink" : "text-success"}`}>
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${!inStock ? "bg-danger" : lowStock ? "bg-warning" : "bg-success"}`} />
            {inStock ? (lowStock ? `Only ${p.stock} left in stock` : "In stock, ready to ship") : "Currently out of stock"}
          </p>

          <div className="mt-4"><AddToCart productId={p.id} stock={p.stock} /></div>
          <div className="mt-3 flex flex-wrap gap-2">
            <WishlistButton productId={p.id} name={p.name} variant="pill" />
            <ShareButton url={`/products/${p.slug}`} title={p.name} variant="pill" />
          </div>

          <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-3 border-t border-line pt-6 text-sm text-ink-soft">
            <li className="flex items-center gap-2"><Truck className="h-[18px] w-[18px] text-primary" aria-hidden="true" />Ships in 1–3 days</li>
            <li className="flex items-center gap-2"><RotateCcw className="h-[18px] w-[18px] text-primary" aria-hidden="true" /><Link href="/info#returns" className="underline decoration-ink/20 underline-offset-4 hover:text-ink">Easy returns</Link></li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-[18px] w-[18px] text-primary" aria-hidden="true" />Secure UPI, card and net-banking checkout</li>
          </ul>
        </div>
      </div>

      {/* ───────────── What makes this toy special ───────────── */}
      {(paragraphs.length > 0 || video) && (
        <section aria-labelledby="about-h" id="about" className="container-x mt-20 scroll-mt-28 sm:mt-24">
          <div className="rounded-[2rem] bg-surface p-6 sm:p-10 lg:p-14">
            <h2 id="about-h" className="section-title">What makes it special</h2>
            <div className={`mt-6 grid gap-8 ${video ? "lg:grid-cols-[1.3fr_1fr] lg:gap-14" : ""}`}>
              <div className="max-w-[64ch] space-y-4 text-base leading-8 text-ink-soft sm:text-[17px]">
                {paragraphs.map((t, i) => <p key={i} className="whitespace-pre-line">{t}</p>)}
              </div>
              {video && <div className="self-start overflow-hidden rounded-3xl"><ProductVideo video={video} title={p.name} poster={p.image} /></div>}
            </div>
          </div>
        </section>
      )}

      {/* ───────────── Skills it helps develop ───────────── */}
      {benefits.length > 0 && (
        <section aria-labelledby="learn-h" id="learn" className="container-x mt-20 scroll-mt-28 sm:mt-24">
          <h2 id="learn-h" className="section-title text-center">Skills it helps develop</h2>
          <ul className="mt-8 grid gap-3 md:mt-10 md:grid-cols-3 md:gap-4">
            {benefits.map((b, i) => {
              const sk = skillForLabel(b.label);
              const lk = sk ? skillLook(sk.slug) : null;
              const Icon = lk?.Icon ?? Sparkles;
              return (
                <li key={i} className={`flex items-start gap-4 rounded-[1.5rem] p-5 md:block md:rounded-[1.75rem] md:p-7 ${tints[i % tints.length]}`}>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-surface text-primary md:h-12 md:w-12"><Icon className="h-5 w-5 md:h-6 md:w-6" aria-hidden="true" /></span>
                  <div className="md:mt-5">
                    {b.label && <h3 className="font-heading text-lg font-semibold leading-tight text-primary md:text-xl">{b.label}</h3>}
                    <p className="mt-1.5 text-[15px] leading-6 text-ink-soft md:mt-2 md:leading-7">{b.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-5 text-center text-sm text-muted">Every child develops at their own pace, so use the age guidance as a starting point.</p>
        </section>
      )}

      {/* ───────────── How to play ───────────── */}
      {(steps.length > 0 || ideas.length > 0) && (
        <section aria-labelledby="play-h" id="play" className="mt-20 scroll-mt-28 bg-secondary py-16 sm:mt-24 sm:py-20">
          <div className="container-x">
            <h2 id="play-h" className="section-title text-center !text-accent">How to play</h2>
            {steps.length > 0 && (
              <ol className={`mt-10 grid gap-4 sm:grid-cols-2 ${steps.length === 4 ? "lg:grid-cols-4" : steps.length > 2 ? "lg:grid-cols-3" : ""}`}>
                {steps.map((st, i) => (
                  <li key={i} className="flex items-start gap-4 rounded-[1.5rem] bg-canvas p-5 sm:block sm:rounded-[1.75rem] sm:p-6">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent font-heading text-lg font-bold text-primary sm:h-11 sm:w-11 sm:text-xl">{i + 1}</span>
                    <p className="pt-1.5 text-base leading-7 text-ink sm:mt-4 sm:pt-0">{st}</p>
                  </li>
                ))}
              </ol>
            )}
            {ideas.length > 0 && (
              <div className="mt-10">
                <h3 className="flex items-center justify-center gap-2 font-heading text-xl font-semibold text-on-secondary"><Lightbulb className="h-5 w-5" aria-hidden="true" />More ways to play</h3>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {ideas.map((x, i) => (
                    <li key={i} className="rounded-2xl bg-on-secondary/10 p-5 text-on-secondary">
                      {x.label && <p className="font-semibold">{x.label}</p>}
                      <p className={`text-[15px] leading-6 text-on-secondary/90 ${x.label ? "mt-1" : ""}`}>{x.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ───────────── In the box, safety, specifications ───────────── */}
      {(box.length > 0 || specs.length > 0 || p.safetyInfo?.trim()) && (
        <section aria-labelledby="details-h" id="details" className="container-x mt-20 scroll-mt-28 sm:mt-24">
          <h2 id="details-h" className="section-title text-center">The details</h2>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {box.length > 0 && (
              <div className="rounded-[1.75rem] bg-surface p-6 sm:p-7">
                <h3 className="flex items-center gap-2.5 font-heading text-xl font-semibold text-primary"><Box className="h-5 w-5" aria-hidden="true" />In the box</h3>
                <ul className="mt-4 space-y-2.5 text-[15px] leading-6 text-ink-soft">
                  {box.map((b, i) => <li key={i} className="flex gap-2.5"><BadgeCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-success" aria-hidden="true" />{b}</li>)}
                </ul>
              </div>
            )}
            {p.safetyInfo?.trim() && (
              <div className="rounded-[1.75rem] bg-accent p-6 sm:p-7">
                <h3 className="flex items-center gap-2.5 font-heading text-xl font-semibold text-primary"><ShieldCheck className="h-5 w-5" aria-hidden="true" />Safety</h3>
                <p className="mt-4 whitespace-pre-line text-[15px] leading-7 text-ink">{p.safetyInfo.trim()}</p>
                <p className="mt-3 text-sm text-ink-soft">Always follow the age guidance printed on the packaging.</p>
              </div>
            )}
            {specs.length > 0 && (
              <div className="rounded-[1.75rem] bg-surface p-6 sm:p-7">
                <h3 className="font-heading text-xl font-semibold text-primary">Specifications</h3>
                <dl className="mt-3 divide-y divide-line text-[15px]">
                  {specs.map(([k, v], i) => (
                    <div key={i} className="flex justify-between gap-6 py-2.5">
                      <dt className="text-muted">{k}</dt>
                      <dd className="text-right font-semibold text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ───────────── Bought together (only from real orders) ───────────── */}
      {togetherReal && (
        <div className="container-x mt-20 sm:mt-24">
          <BoughtTogether
            current={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, stock: p.stock }}
            others={bundle}
            heading="Frequently bought together"
            sub="Customers often buy these in the same order."
          />
        </div>
      )}

      {/* ───────────── Reviews ───────────── */}
      <section aria-labelledby="reviews-h" id="reviews" className="container-x mt-20 scroll-mt-28 sm:mt-24">
        <h2 id="reviews-h" className="section-title text-center">What parents say</h2>
        <Suspense fallback={null}><ReviewedBanner /></Suspense>
        {p.reviewCount === 0 ? (
          <p className="mx-auto mt-5 max-w-md text-center text-[15px] text-muted">No reviews yet. Buyers can review this toy from the link in their shipping email or order page.</p>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-[300px_1fr] lg:gap-16">
            <div className="self-start rounded-[1.75rem] bg-surface p-6 lg:sticky lg:top-28">
              <div className="flex items-end gap-3">
                <p className="font-heading text-6xl font-bold leading-none text-primary">{p.avgRating.toFixed(1)}</p>
                <div className="pb-1">
                  <Stars value={p.avgRating} />
                  <p className="mt-1 text-sm text-muted">{p.reviewCount} verified {p.reviewCount === 1 ? "review" : "reviews"}</p>
                </div>
              </div>
              <ul className="mt-6 space-y-2.5">
                {[5, 4, 3, 2, 1].map((n) => (
                  <li key={n} className="flex items-center gap-3 text-sm text-muted">
                    <span className="w-8 tabular-nums">{n} ★</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-primary" style={{ width: `${((counts[n] ?? 0) / p.reviewCount) * 100}%` }} /></span>
                    <span className="w-6 text-right tabular-nums">{counts[n] ?? 0}</span>
                  </li>
                ))}
              </ul>
            </div>
            <ul className="divide-y divide-line border-t border-line">
              {reviews.map((r) => (
                <li key={r.id} className="py-6">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Stars value={r.rating} />
                    {r.title && <p className="font-semibold text-ink">{r.title}</p>}
                  </div>
                  <p className="mt-2 whitespace-pre-line break-words text-[15px] leading-7 text-ink-soft">{r.body}</p>
                  <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                    <b className="font-semibold text-ink">{r.authorName}</b>
                    <span>{new Date(r.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" })}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-success"><BadgeCheck className="h-4 w-4" aria-hidden="true" />Verified purchase</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* ───────────── FAQs (blue band) ───────────── */}
      <section aria-labelledby="faq-h" id="faq" className="mt-20 scroll-mt-28 bg-secondary py-16 sm:mt-24 sm:py-20">
        <div className="container-x max-w-3xl">
          <h2 id="faq-h" className="section-title text-center !text-accent">Questions parents ask</h2>
          <div className="mt-10 border-t border-on-secondary/25">
            {faqs.map((f, i) => <Faq key={i} q={f.q}>{f.a}</Faq>)}
            <Faq q="How fast is delivery, and can I return it?">
              Orders are dispatched in 1–3 business days. {freeShip ? "This toy ships free." : `Shipping is free on orders above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}.`}{" "}
              <Link href="/info#returns" className="font-semibold underline decoration-on-secondary/50 underline-offset-4 hover:decoration-on-secondary">Read the full return policy</Link>
            </Faq>
          </div>
        </div>
      </section>

      {similar.length > 0 && (
        <ProductRail id="similar" title="You might also like" products={similar.slice(0, 4)} href="/shop" />
      )}

      <StickyBuyBar targetId="buy" productId={p.id} name={p.name} priceLabel={formatINR(p.price)} inStock={inStock} />
    </div>
  );
}
