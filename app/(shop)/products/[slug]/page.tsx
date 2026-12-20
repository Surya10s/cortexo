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
import { RecentlyViewed } from "@/components/SavedProducts";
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

/** A section of the product story, with a clear heading. */
function Section({ id, title, sub, children, className = "" }: { id: string; title: string; sub?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`container-x mt-20 scroll-mt-28 sm:mt-24 ${className}`}>
      <h2 id={`${id}-h`} className="section-title">{title}</h2>
      {sub && <p className="lede mt-3">{sub}</p>}
      <div className="mt-8 sm:mt-10">{children}</div>
    </section>
  );
}

/** One collapsible question (FAQs, shipping). Works without JavaScript. */
function Faq({ q, children, open = false }: { q: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-line">
      <summary className={`flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base font-semibold text-ink [&::-webkit-details-marker]:hidden ${ring}`}>
        {q}
        <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sky text-lg text-primary transition-transform duration-300 group-open:rotate-45">+</span>
      </summary>
      <div className="pb-6 pr-12 text-[15px] leading-7 text-ink-soft">{children}</div>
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
  const ideaTint = ["bg-sky", "bg-butter", "bg-mint", "bg-blush"];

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

      <div className="container-x pt-6"><Breadcrumbs items={crumbs} /></div>

      {/* ───────────── Gallery + buy column ───────────── */}
      <div className="container-x mt-6 grid items-start gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div className="lg:sticky lg:top-28">
          <ProductGallery images={gallery} />
        </div>

        <div id="buy" className="scroll-mt-28">
          {p.category && (
            <Link href={`/category/${p.category.slug}`} className="text-sm font-semibold text-secondary-dark hover:underline">{p.category.name}</Link>
          )}
          <h1 className="mt-2 font-heading text-[1.75rem] font-bold leading-[1.1] tracking-[-0.015em] text-ink sm:text-[2.25rem]">{p.name}</h1>

          {p.reviewCount > 0 && (
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink">
              <Stars value={p.avgRating} /> <b className="text-ink">{p.avgRating.toFixed(1)}</b>
              <span className="text-muted underline decoration-ink/20 underline-offset-4">{p.reviewCount} {p.reviewCount === 1 ? "review" : "reviews"}</span>
            </a>
          )}

          <div className="mt-5"><Price price={p.price} mrp={p.mrp} large /></div>
          <p className="mt-1 text-sm text-muted">
            Inclusive of all taxes. {freeShip ? <span className="font-semibold text-success">This toy ships free.</span> : `Free shipping above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}.`}
          </p>

          {p.shortDescription && <p className="mt-5 text-base leading-7 text-ink-soft">{p.shortDescription}</p>}

          {/* Age and skills at a glance */}
          {(age || skills.length > 0) && (
            <div className="mt-6 flex flex-wrap gap-2">
              {age && (
                <Link href={ageGroup ? `/age/${ageGroup.slug}` : "/shop"} className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-sm font-semibold ${look?.tile ?? "bg-butter"} ${look?.text ?? "text-ink"} ${ring}`}>
                  <Baby className="h-4 w-4" aria-hidden="true" />Ages {age}
                </Link>
              )}
              {skills.map((s) => {
                const { Icon, icon } = skillLook(s.slug);
                return (
                  <Link key={s.slug} href={`/skills/${s.slug}`} className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-primary/40 ${ring}`}>
                    <Icon className={`h-4 w-4 ${icon}`} aria-hidden="true" />{s.label}
                  </Link>
                );
              })}
            </div>
          )}

          <p className={`mt-6 inline-flex items-center gap-2 text-sm font-semibold ${!inStock ? "text-danger" : lowStock ? "text-ink" : "text-success"}`}>
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${!inStock ? "bg-danger" : lowStock ? "bg-sun ring-2 ring-sun/40" : "bg-success"}`} />
            {inStock ? (lowStock ? `Only ${p.stock} left in stock` : "In stock, ready to ship") : "Currently out of stock"}
          </p>

          <div className="mt-4"><AddToCart productId={p.id} stock={p.stock} /></div>
          <div className="mt-3 flex flex-wrap gap-2">
            <WishlistButton productId={p.id} name={p.name} variant="pill" />
            <ShareButton url={`/products/${p.slug}`} title={p.name} variant="pill" />
          </div>

          <ul className="mt-7 grid gap-3 rounded-3xl bg-surface p-5 text-sm ring-1 ring-line sm:grid-cols-3 sm:gap-4">
            {[
              { Icon: Truck, title: "Ships in 1–3 days", text: freeShip ? "Free delivery" : `Free above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}` },
              { Icon: RotateCcw, title: "Easy returns", text: "See our policy", href: "/info#returns" },
              { Icon: ShieldCheck, title: "Secure checkout", text: "UPI, cards, net banking" },
            ].map(({ Icon, title, text, href }) => (
              <li key={title} className="flex items-start gap-3 sm:flex-col sm:gap-2">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky text-primary"><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
                <span>
                  <b className="block font-semibold text-ink">{title}</b>
                  {href ? <Link href={href} className="text-muted underline decoration-ink/20 underline-offset-4 hover:text-ink">{text}</Link> : <span className="text-muted">{text}</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ───────────── Why parents will love it ───────────── */}
      <Section id="about" title="Why parents will love it">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
          <div className="max-w-[68ch] space-y-4 text-base leading-8 text-ink-soft sm:text-[17px]">
            {paragraphs.map((t, i) => <p key={i} className="whitespace-pre-line">{t}</p>)}
            {video && <div className="mt-6 overflow-hidden rounded-3xl"><ProductVideo video={video} title={p.name} poster={p.image} /></div>}
          </div>
          {(age || skills.length > 0) && (
            <aside className={`self-start rounded-3xl p-6 sm:p-8 ${look?.tile ?? "bg-butter"} ${look?.text ?? "text-ink"}`} aria-label="At a glance">
              <h3 className="font-heading text-xl font-extrabold tracking-[-0.01em]">At a glance</h3>
              <dl className="mt-5 space-y-4 text-[15px]">
                {age && <div><dt className={look?.sub ?? "text-ink-soft"}>Best for</dt><dd className="mt-0.5 font-semibold">Ages {age}</dd></div>}
                {skills.length > 0 && <div><dt className={look?.sub ?? "text-ink-soft"}>Skills it practises</dt><dd className="mt-0.5 font-semibold">{skills.map((s) => s.label).join(", ")}</dd></div>}
                {box.length > 0 && <div><dt className={look?.sub ?? "text-ink-soft"}>In the box</dt><dd className="mt-0.5 font-semibold">{box.length} {box.length === 1 ? "item" : "items"} (see below)</dd></div>}
              </dl>
            </aside>
          )}
        </div>
      </Section>

      {/* ───────────── What your child can learn ───────────── */}
      {benefits.length > 0 && (
        <Section id="learn" title="What your child can learn" sub="Every child develops at their own pace, so use the age guidance as a starting point.">
          <ul className="grid gap-4 md:grid-cols-3">
            {benefits.map((b, i) => {
              const sk = skillForLabel(b.label);
              const lk = sk ? skillLook(sk.slug) : null;
              const Icon = lk?.Icon ?? Sparkles;
              return (
                <li key={i} className="rounded-3xl border border-line bg-surface p-6 sm:p-7">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl ${lk?.tile ?? "bg-butter"} ${lk?.icon ?? "text-ink"}`}><Icon className="h-6 w-6" aria-hidden="true" /></span>
                  {b.label && <h3 className="card-title mt-5">{b.label}</h3>}
                  <p className="mt-2 text-[15px] leading-7 text-ink-soft">{b.text}</p>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {/* ───────────── How to play ───────────── */}
      {(steps.length > 0 || ideas.length > 0) && (
        <Section id="play" title="How to play">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
            {steps.length > 0 && (
              <ol className="space-y-5">
                {steps.map((st, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary font-heading text-sm font-bold text-on-primary">{i + 1}</span>
                    <span className="pt-1.5 text-base leading-7 text-ink-soft">{st}</span>
                  </li>
                ))}
              </ol>
            )}
            {ideas.length > 0 && (
              <div>
                <h3 className="flex items-center gap-2 font-heading text-lg font-bold text-ink"><Lightbulb className="h-5 w-5 text-warning" aria-hidden="true" />More ways to play</h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {ideas.map((x, i) => (
                    <li key={i} className={`rounded-2xl p-5 ${ideaTint[i % ideaTint.length]}`}>
                      {x.label && <p className="text-sm font-bold text-ink">{x.label}</p>}
                      <p className={`text-[15px] leading-6 text-ink-soft ${x.label ? "mt-1" : ""}`}>{x.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* ───────────── In the box, specifications, safety ───────────── */}
      {(box.length > 0 || specs.length > 0 || p.safetyInfo?.trim()) && (
        <Section id="details" title="Details & safety">
          <div className="grid gap-4 lg:grid-cols-3">
            {box.length > 0 && (
              <div className="rounded-3xl border border-line bg-surface p-6 sm:p-7">
                <h3 className="flex items-center gap-2.5 font-heading text-lg font-bold text-ink"><Box className="h-5 w-5 text-primary" aria-hidden="true" />What&apos;s in the box</h3>
                <ul className="mt-4 space-y-2.5 text-[15px] leading-6 text-ink-soft">
                  {box.map((b, i) => <li key={i} className="flex gap-2.5"><BadgeCheck className="mt-0.5 h-[18px] w-[18px] shrink-0 text-success" aria-hidden="true" />{b}</li>)}
                </ul>
              </div>
            )}
            {specs.length > 0 && (
              <div className="rounded-3xl border border-line bg-surface p-6 sm:p-7">
                <h3 className="font-heading text-lg font-bold text-ink">Specifications</h3>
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
            {p.safetyInfo?.trim() && (
              <div className="rounded-3xl bg-butter p-6 sm:p-7">
                <h3 className="flex items-center gap-2.5 font-heading text-lg font-bold text-ink"><ShieldCheck className="h-5 w-5 text-ink" aria-hidden="true" />Safety</h3>
                <p className="mt-4 whitespace-pre-line text-[15px] leading-7 text-ink-soft">{p.safetyInfo.trim()}</p>
                <p className="mt-3 text-sm text-ink-soft">Always follow the age guidance printed on the packaging.</p>
              </div>
            )}
          </div>
        </Section>
      )}

      {/* ───────────── Bought together ───────────── */}
      <div className="container-x mt-20 sm:mt-24">
        <BoughtTogether
          current={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, stock: p.stock }}
          others={bundle}
          heading={togetherReal ? "Frequently bought together" : "Pairs well with"}
          sub={togetherReal ? "Customers often buy these in the same order." : "More toys that suit a similar age or skill."}
        />
      </div>

      {/* ───────────── Reviews ───────────── */}
      <Section id="reviews" title="Customer reviews" sub={p.reviewCount > 0 ? "From verified purchases only." : undefined}>
        <Suspense fallback={null}><ReviewedBanner /></Suspense>
        {p.reviewCount === 0 ? (
          <div className="rounded-3xl border border-dashed border-line-strong bg-surface px-6 py-12 text-center">
            <p className="font-heading text-xl font-extrabold text-ink">No reviews yet</p>
            <p className="mx-auto mt-2 max-w-sm text-[15px] text-muted">Buyers can share their experience from the review link in their shipping email or order page.</p>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[300px_1fr] lg:gap-16">
            <div className="self-start rounded-3xl bg-surface p-6 ring-1 ring-line lg:sticky lg:top-28">
              <div className="flex items-end gap-3">
                <p className="font-heading text-6xl font-extrabold leading-none tracking-tighter text-ink">{p.avgRating.toFixed(1)}</p>
                <div className="pb-1">
                  <Stars value={p.avgRating} />
                  <p className="mt-1 text-sm text-muted">{p.reviewCount} verified {p.reviewCount === 1 ? "review" : "reviews"}</p>
                </div>
              </div>
              <ul className="mt-6 space-y-2.5">
                {[5, 4, 3, 2, 1].map((n) => (
                  <li key={n} className="flex items-center gap-3 text-sm text-muted">
                    <span className="w-8 tabular-nums">{n} ★</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-sun" style={{ width: `${((counts[n] ?? 0) / p.reviewCount) * 100}%` }} /></span>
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
      </Section>

      {/* ───────────── FAQs ───────────── */}
      <Section id="faq" title="Questions parents ask">
        <div className="max-w-3xl border-t border-line">
          {faqs.map((f, i) => <Faq key={i} q={f.q}>{f.a}</Faq>)}
          <Faq q="How fast is delivery, and can I return it?">
            Orders are dispatched in 1–3 business days. {freeShip ? "This toy ships free." : `Shipping is free on orders above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}.`}{" "}
            <Link href="/info#returns" className="font-semibold text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary">Read the full return policy</Link>
          </Faq>
        </div>
      </Section>

      {similar.length > 0 && (
        <ProductRail id="similar" title="Similar toys" subtitle="Chosen for a similar age, skill or category." products={similar} href={p.category ? `/category/${p.category.slug}` : "/shop"} />
      )}
      <div className="container-x"><RecentlyViewed currentId={p.id} /></div>

      <StickyBuyBar targetId="buy" productId={p.id} name={p.name} priceLabel={formatINR(p.price)} inStock={inStock} />
    </div>
  );
}
