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
import { ReturnIcon, ShieldIcon, TruckIcon } from "@/components/Icons";
import { FREE_SHIPPING_ABOVE_PAISE, SHIPPING_FLAT_PAISE, formatINR } from "@/lib/constants";
import { ageLabel, skillBySlug } from "@/lib/taxonomy";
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

/** One collapsible block of product information. Works without JavaScript. */
function Panel({ id, title, open = false, children }: { id: string; title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details id={id} open={open} className="group scroll-mt-28 border-b border-ink/[0.08]">
      <summary className={`flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[15px] font-semibold text-ink [&::-webkit-details-marker]:hidden ${ring}`}>
        {title}
        <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink/[0.05] text-ink transition-transform duration-300 group-open:rotate-45">+</span>
      </summary>
      <div className="pb-6 text-[15px] leading-7 text-ink-soft">{children}</div>
    </details>
  );
}

function SectionHeading({ id, eyebrow, title }: { id: string; eyebrow?: string; title: string }) {
  return (
    <div className="mb-8">
      {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>}
      <h2 id={id} className="mt-2 font-heading text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">{title}</h2>
    </div>
  );
}

/* ───────────────────────────── Page ───────────────────────────── */

export default async function ProductPage({ params }: Props) {
  const page = await getProductPage((await params).slug);
  if (!page) notFound();
  const { product: p, reviews, counts, similar, boughtTogether } = page;

  const inStock = p.stock > 0;
  const lowStock = inStock && p.stock <= 5;
  const age = ageLabel(p.ageMinMonths, p.ageMaxMonths);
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
      <div className="container-x mt-6 grid items-start gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
        <div className="lg:sticky lg:top-24">
          <ProductGallery images={gallery} />
        </div>

        <div>
          {/* ── Buy box ── */}
          <div id="buy">
            <p className="text-xs text-muted">
              {p.brand && <span className="font-semibold uppercase tracking-[0.14em] text-ink-soft">{p.brand}</span>}
              {p.brand && p.category && <span aria-hidden="true"> · </span>}
              {p.category && <Link href={`/category/${p.category.slug}`} className="hover:text-ink hover:underline">{p.category.name}</Link>}
            </p>

            <h1 className="mt-2 font-heading text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-4xl">{p.name}</h1>

            {p.reviewCount > 0 && (
              <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink">
                <Stars value={p.avgRating} /> <b className="text-ink">{p.avgRating.toFixed(1)}</b>
                <span className="text-muted underline decoration-ink/20 underline-offset-4">{p.reviewCount} {p.reviewCount === 1 ? "review" : "reviews"}</span>
              </a>
            )}

            <div className="mt-5 text-2xl"><Price price={p.price} mrp={p.mrp} large /></div>
            <p className="mt-1 text-xs text-muted">
              Inclusive of all taxes · {p.price > FREE_SHIPPING_ABOVE_PAISE ? <span className="font-medium text-success">Free shipping on this item</span> : `Free shipping above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}`}
            </p>

            {p.shortDescription && <p className="mt-5 leading-7 text-ink-soft">{p.shortDescription}</p>}

            {(age || skills.length > 0) && (
              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-6">
                {age && (<><dt className="text-muted">Age</dt><dd className="font-semibold text-ink">{age}</dd></>)}
                {skills.length > 0 && (
                  <>
                    <dt className="text-muted">Skills</dt>
                    <dd className="flex flex-wrap gap-1.5">
                      {skills.map((s) => (
                        <Link key={s.slug} href={`/skills/${s.slug}`} className={`rounded-full border border-ink/10 px-3 py-1 text-[13px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white ${ring}`}>{s.label}</Link>
                      ))}
                    </dd>
                  </>
                )}
              </dl>
            )}

            <p className={`mt-6 inline-flex items-center gap-2 text-sm font-medium ${!inStock ? "text-danger" : lowStock ? "text-ink" : "text-success"}`}>
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${!inStock ? "bg-danger" : lowStock ? "bg-warning" : "bg-success"}`} />
              {inStock ? (lowStock ? `Only ${p.stock} left in stock` : "In stock, ready to ship") : "Currently out of stock"}
            </p>

            <div className="mt-4"><AddToCart productId={p.id} stock={p.stock} /></div>
            <div className="mt-3 flex flex-wrap gap-2">
              <WishlistButton productId={p.id} name={p.name} variant="pill" />
              <ShareButton url={`/products/${p.slug}`} title={p.name} variant="pill" />
            </div>

            <ul className="mt-6 divide-y divide-ink/[0.07] rounded-2xl border border-ink/[0.08] text-sm">
              {[
                { Icon: TruckIcon, title: "Dispatched in 1–3 business days", body: null },
                { Icon: ReturnIcon, title: "Easy returns", body: <Link href="/info#returns" className="text-muted underline decoration-ink/20 underline-offset-4 hover:text-ink">See return policy</Link> },
                { Icon: ShieldIcon, title: "Secure checkout", body: <span className="text-muted">UPI, cards, net banking</span> },
              ].map(({ Icon, title, body }) => (
                <li key={title} className="flex items-center gap-3 px-4 py-3">
                  <Icon className="h-5 w-5 shrink-0 text-ink" />
                  <span className="font-medium text-ink">{title}</span>
                  {body && <span className="ml-auto text-xs">{body}</span>}
                </li>
              ))}
            </ul>
          </div>

          {/* ── Product information ── */}
          <div className="mt-8 border-t border-ink/[0.08]">
            <Panel id="about" title="Description" open>
              <div className="space-y-4">{paragraphs.map((t, i) => <p key={i} className="whitespace-pre-line">{t}</p>)}</div>
              {video && <div className="mt-5 overflow-hidden rounded-2xl"><ProductVideo video={video} title={p.name} poster={p.image} /></div>}
            </Panel>

            {benefits.length > 0 && (
              <Panel id="learn" title="What your child can learn">
                <ul className="space-y-4">
                  {benefits.map((b, i) => (
                    <li key={i} className="flex gap-3">
                      <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>{b.label && <b className="font-semibold text-ink">{b.label}. </b>}{b.text}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-muted">Every child develops at their own pace, so use the age guidance as a starting point.</p>
              </Panel>
            )}

            {(steps.length > 0 || ideas.length > 0) && (
              <Panel id="play" title="How to play">
                {steps.length > 0 && (
                  <ol className="space-y-3">
                    {steps.map((s, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink text-xs font-semibold text-white">{i + 1}</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ol>
                )}
                {ideas.length > 0 && (
                  <div className={steps.length > 0 ? "mt-6" : ""}>
                    <p className="text-sm font-semibold text-ink">More ways to play</p>
                    <ul className="mt-3 space-y-3">
                      {ideas.map((x, i) => (
                        <li key={i} className="rounded-xl bg-ink/[0.03] p-4">
                          {x.label && <p className="text-sm font-semibold text-ink">{x.label}</p>}
                          <p className={x.label ? "mt-1 text-sm" : "text-sm"}>{x.text}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Panel>
            )}

            {(box.length > 0 || specs.length > 0) && (
              <Panel id="details" title="In the box & specifications">
                {box.length > 0 && (
                  <>
                    <p className="text-sm font-semibold text-ink">What&apos;s in the box</p>
                    <ul className="mt-2 space-y-1.5">
                      {box.map((b, i) => <li key={i} className="flex gap-2.5"><span aria-hidden="true" className="text-success">✓</span>{b}</li>)}
                    </ul>
                  </>
                )}
                {specs.length > 0 && (
                  <dl className={`divide-y divide-ink/[0.07] text-sm ${box.length > 0 ? "mt-6" : ""}`}>
                    {specs.map(([k, v], i) => (
                      <div key={i} className="flex justify-between gap-6 py-2.5">
                        <dt className="text-muted">{k}</dt>
                        <dd className={`text-right font-medium text-ink ${k === "SKU" ? "font-mono" : ""}`}>{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </Panel>
            )}

            {p.safetyInfo?.trim() && (
              <Panel id="safety" title="Safety information">
                <p className="whitespace-pre-line">{p.safetyInfo.trim()}</p>
                <p className="mt-3 text-xs text-muted">Adult supervision is always recommended. Follow the age guidance printed on the packaging.</p>
              </Panel>
            )}

            {faqs.length > 0 && (
              <Panel id="faq" title="FAQs">
                <dl className="space-y-5">
                  {faqs.map((f, i) => (
                    <div key={i}>
                      <dt className="font-semibold text-ink">{f.q}</dt>
                      <dd className="mt-1">{f.a}</dd>
                    </div>
                  ))}
                </dl>
              </Panel>
            )}

            <Panel id="shipping" title="Shipping & returns">
              <p>Orders are dispatched in 1–3 business days. {p.price > FREE_SHIPPING_ABOVE_PAISE ? "This item ships free." : `Shipping is free on orders above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}.`}</p>
              <p className="mt-2"><Link href="/info#returns" className="font-medium text-ink underline decoration-ink/20 underline-offset-4 hover:decoration-ink">Read the full return policy</Link></p>
            </Panel>
          </div>
        </div>
      </div>

      {/* ───────────── Bought together ───────────── */}
      <div className="container-x mt-24">
        <BoughtTogether
          current={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, stock: p.stock }}
          others={bundle}
          heading={togetherReal ? "Frequently bought together" : "Pairs well with"}
          sub={togetherReal ? "Customers often buy these in the same order." : "More toys that suit a similar age or skill."}
        />
      </div>

      {/* ───────────── Reviews ───────────── */}
      <section id="reviews" aria-labelledby="reviews-h" className="container-x mt-24 scroll-mt-28">
        <SectionHeading id="reviews-h" eyebrow="Verified buyers" title="Customer reviews" />
        <Suspense fallback={null}><ReviewedBanner /></Suspense>

        {p.reviewCount === 0 ? (
          <div className="rounded-3xl border border-dashed border-ink/15 px-6 py-12 text-center">
            <p className="font-heading text-xl font-semibold text-ink">No reviews yet</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted">Buyers can share their experience from the review link in their shipping email or order page.</p>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[300px_1fr] lg:gap-16">
            <div className="self-start lg:sticky lg:top-28">
              <div className="flex items-end gap-3">
                <p className="font-heading text-6xl font-semibold leading-none tracking-tighter text-ink">{p.avgRating.toFixed(1)}</p>
                <div className="pb-1">
                  <Stars value={p.avgRating} />
                  <p className="mt-1 text-xs text-muted">{p.reviewCount} verified {p.reviewCount === 1 ? "review" : "reviews"}</p>
                </div>
              </div>
              <ul className="mt-6 space-y-2.5">
                {[5, 4, 3, 2, 1].map((n) => (
                  <li key={n} className="flex items-center gap-3 text-xs text-muted">
                    <span className="w-8 tabular-nums">{n} ★</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/[0.07]"><span className="block h-full rounded-full bg-ink" style={{ width: `${((counts[n] ?? 0) / p.reviewCount) * 100}%` }} /></span>
                    <span className="w-6 text-right tabular-nums">{counts[n] ?? 0}</span>
                  </li>
                ))}
              </ul>
            </div>

            <ul className="divide-y divide-ink/[0.08] border-t border-ink/[0.08]">
              {reviews.map((r) => (
                <li key={r.id} className="py-6">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Stars value={r.rating} />
                    {r.title && <p className="font-semibold text-ink">{r.title}</p>}
                  </div>
                  <p className="mt-2 whitespace-pre-line break-words text-[15px] leading-7 text-ink-soft">{r.body}</p>
                  <p className="mt-3 flex flex-wrap items-center gap-x-2 text-xs text-muted">
                    <b className="font-semibold text-ink">{r.authorName}</b>
                    <span aria-hidden="true">·</span>
                    {new Date(r.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" })}
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-success">✓ Verified purchase</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <ProductRail id="similar" eyebrow="More to discover" title="Similar toys" subtitle="Chosen for a similar age, skill or category." products={similar} href={p.category ? `/category/${p.category.slug}` : "/shop"} />
      <div className="container-x"><RecentlyViewed currentId={p.id} /></div>

      <StickyBuyBar targetId="buy" productId={p.id} name={p.name} priceLabel={formatINR(p.price)} inStock={inStock} />
    </div>
  );
}