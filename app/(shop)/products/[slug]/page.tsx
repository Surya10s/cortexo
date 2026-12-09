
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductPage } from "@/lib/data";
import ReviewedBanner from "@/components/ReviewedBanner";
import AddToCart from "@/components/AddToCart";
import ProductGallery from "@/components/ProductGallery";
import ProductCard from "@/components/ProductCard";
import ProductCarousel from "@/components/ProductCarousel";
import StickyBuyBar from "@/components/StickyBuyBar";
import Price from "@/components/Price";
import Stars from "@/components/Stars";
import { FREE_SHIPPING_ABOVE_PAISE, formatINR } from "@/lib/constants";

export const revalidate = 60;
export async function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ slug: string }> };

const display =
  "font-body font-medium tracking-wide";

const eyebrow =
  "text-[11px] font-semibold uppercase tracking-[0.2em] text-primary";

const grid = {
  backgroundImage:
    "linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)",
  backgroundSize: "40px 40px",
};

export async function generateMetadata({
  params,
}: Params): Promise<Metadata> {
  const { slug } = await params;
  const page = await getProductPage(slug);

  if (!page) return {};

  const p = page.product;
  const desc = (p.shortDescription || p.description).slice(0, 160);

  return {
    title: p.name,
    description: desc,
    openGraph: {
      title: p.name,
      description: desc,
      images: [p.image],
    },
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const page = await getProductPage(slug);

  if (!page) notFound();

  const { product: p, reviews, counts, related } = page;

  const gallery = [
    { url: p.image, alt: p.name },
    ...p.images
      .filter((i) => i.url !== p.image)
      .map((i) => ({ url: i.url, alt: i.alt || p.name })),
  ];

  const inStock = p.stock > 0;
  const lowStock = inStock && p.stock <= 5;
  const saving = p.mrp && p.mrp > p.price ? p.mrp - p.price : 0;

  const specs = (p.specs ?? "")
    .split("\n")
    .map((l) => l.split(/:(.+)/))
    .filter((x) => x[0]?.trim() && x[1]?.trim())
    .map((x) => [x[0].trim(), x[1].trim()]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: [
      /^https?:\/\//.test(p.image) ? p.image : `${siteUrl}${p.image}`,
    ],
    description: p.shortDescription || p.description,
    ...(p.sku ? { sku: p.sku } : {}),
    ...(p.brand
      ? { brand: { "@type": "Brand", name: p.brand } }
      : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: (p.price / 100).toFixed(2),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${siteUrl}/products/${p.slug}`,
    },
    ...(p.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: p.avgRating,
            reviewCount: p.reviewCount,
          },
        }
      : {}),
  };

  const perks = [
    {
      title: "Shipping & delivery",
      text: `Free on orders above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}.`,
      icon: (
        <>
          <path d="M3 7h11v9H3z" />
          <path d="M14 10h4l3 3v3h-7z" />
          <circle cx="7" cy="18" r="1.6" />
          <circle cx="17" cy="18" r="1.6" />
        </>
      ),
    },
    {
      title: "Secure payments",
      text: "UPI, cards and net banking via Razorpay.",
      icon: (
        <>
          <path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z" />
          <path d="M9 12l2 2 4-4" />
        </>
      ),
    },
    {
      title: "Returns & refunds",
      text: "Check our return eligibility and refund policy.",
      href: "/info#returns",
      icon: (
        <>
          <path d="M9 14L4 9l5-5" />
          <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
        </>
      ),
    },
  ];

  return (
    <div className="pb-20 md:pb-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 text-xs text-muted sm:text-sm"
      >
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <Link href="/" className="transition-colors hover:text-primary hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/shop" className="transition-colors hover:text-primary hover:underline">
              Shop
            </Link>
          </li>

          {p.category && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={`/category/${p.category.slug}`}
                  className="transition-colors hover:text-primary hover:underline"
                >
                  {p.category.name}
                </Link>
              </li>
            </>
          )}

          <li aria-hidden="true">/</li>
          <li
            aria-current="page"
            className="max-w-[12rem] truncate font-medium text-ink"
          >
            {p.name}
          </li>
        </ol>
      </nav>

      {/* Main product section */}
      <section className="grid items-start gap-8 lg:grid-cols-2 lg:gap-14">
        <div className="lg:sticky lg:top-24">
          <ProductGallery images={gallery} />
        </div>

        <div>
          {p.brand && <p className={eyebrow}>{p.brand}</p>}

          <h1
            className={`${display} mt-2 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl`}
          >
            {p.name}
          </h1>

          {/* Reviews rating */}
          <div className="mt-3">
            {p.reviewCount > 0 ? (
              <a
                href="#reviews"
                className="inline-flex items-center gap-2 text-sm text-ink-soft hover:text-primary hover:underline"
              >
                <Stars value={p.avgRating} />
                <span className="font-semibold text-ink">
                  {p.avgRating.toFixed(1)}
                </span>
                <span>
                  ({p.reviewCount}{" "}
                  {p.reviewCount === 1 ? "review" : "reviews"})
                </span>
              </a>
            ) : (
              <a
                href="#reviews"
                className="text-sm text-muted hover:text-primary hover:underline"
              >
                No reviews yet
              </a>
            )}
          </div>

          {/* Price */}
          <div className="mt-6 border-y border-line py-5">
            <Price price={p.price} mrp={p.mrp} large />
            <p className="mt-1.5 text-xs text-muted">
              Inclusive of all taxes
              {saving > 0 && (
                <>
                  {" · "}
                  <span className="font-medium text-success">
                    You save {formatINR(saving)}
                  </span>
                </>
              )}
            </p>
          </div>

          {/* Stock status */}
          <p
            className="mt-4 flex items-center gap-2 text-sm font-medium"
            role="status"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                !inStock
                  ? "bg-danger"
                  : lowStock
                    ? "bg-warning"
                    : "bg-success"
              }`}
              aria-hidden="true"
            />
            <span
              className={
                !inStock
                  ? "text-danger"
                  : lowStock
                    ? "text-amber-700"
                    : "text-success"
              }
            >
              {!inStock
                ? "Currently out of stock"
                : lowStock
                  ? `Only ${p.stock} left in stock`
                  : "In stock and ready to ship"}
            </span>
          </p>

          {p.shortDescription && (
            <p className="mt-4 text-sm leading-7 text-ink-soft">
              {p.shortDescription}
            </p>
          )}

          {/* Buy box */}
          <div
            id="buy"
            className="mt-6 scroll-mt-24 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5"
          >
            <AddToCart productId={p.id} stock={p.stock} />
          </div>

          {/* Benefits */}
          <ul className="mt-6 grid gap-4">
            {perks.map((k) => (
              <li key={k.title} className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {k.icon}
                  </svg>
                </span>

                <div>
                  <p className="text-sm font-semibold text-ink">
                    {k.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-muted">
                    {k.text}
                    {k.href && (
                      <>
                        {" "}
                        <Link
                          href={k.href}
                          className="font-medium text-primary underline underline-offset-2 hover:text-primary-dark"
                        >
                          Learn more
                        </Link>
                      </>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          {/* SKU and category */}
          <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-4 text-xs text-muted">
            {p.sku && (
              <span className="rounded-full border border-line-strong px-3 py-1">
                SKU: {p.sku}
              </span>
            )}

            {p.category && (
              <Link
                href={`/category/${p.category.slug}`}
                className="rounded-full border border-line-strong px-3 py-1 transition-colors hover:border-primary hover:text-primary"
              >
                {p.category.name}
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Description and specifications */}
      <section
        className="mt-16 grid gap-10 border-t border-line pt-10 md:grid-cols-2"
        aria-label="Product details"
      >
        <div>
          <p className={eyebrow}>Product information</p>
          <h2
            className={`${display} mt-2 text-2xl font-extrabold tracking-tight text-ink`}
          >
            About this product
          </h2>
          <div className="mt-4 whitespace-pre-line text-sm leading-8 text-ink-soft">
            {p.description}
          </div>
        </div>

        {specs.length > 0 && (
          <div>
            <p className={eyebrow}>Details</p>
            <h2
              className={`${display} mt-2 text-2xl font-extrabold tracking-tight text-ink`}
            >
              Specifications
            </h2>

            <table className="mt-4 w-full text-sm">
              <tbody className="divide-y divide-line border-y border-line">
                {specs.map(([k, v]) => (
                  <tr key={k}>
                    <th
                      scope="row"
                      className="w-1/3 py-3.5 pr-4 text-left font-medium text-muted"
                    >
                      {k}
                    </th>
                    <td className="py-3.5 text-ink">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Reviews */}
      <section
        id="reviews"
        className="mt-16 scroll-mt-24 border-t border-line pt-10"
        aria-labelledby="reviews-heading"
      >
        <p className={eyebrow}>Customer feedback</p>

        <h2
          id="reviews-heading"
          className={`${display} mt-2 text-2xl font-extrabold tracking-tight text-ink`}
        >
          Customer reviews
        </h2>

        <Suspense fallback={null}>
          <ReviewedBanner />
        </Suspense>

        {p.reviewCount === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-primary-tint bg-primary-soft p-8 text-center">
            <p className="font-medium text-ink">
              No reviews yet
            </p>
            <p className="mt-2 text-sm text-muted">
              Buyers can share their experience from the review link we email
              them, or from their order page.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {/* Rating summary */}
            <div className="relative self-start overflow-hidden rounded-2xl bg-primary p-6 text-white">
              <div
                className="absolute inset-0"
                style={grid}
                aria-hidden="true"
              />

              <div className="relative">
                <p
                  className={`${display} text-5xl font-extrabold tracking-tight`}
                >
                  {p.avgRating.toFixed(1)}
                  <span className="text-lg font-semibold text-white/60">
                    {" "}
                    / 5
                  </span>
                </p>

                <div className="mt-2">
                  <Stars value={p.avgRating} className="text-xl" />
                </div>

                <p className="mt-2 text-sm text-white/75">
                  Based on {p.reviewCount} verified{" "}
                  {p.reviewCount === 1 ? "review" : "reviews"}
                </p>

                <ul className="mt-6 space-y-2.5">
                  {[5, 4, 3, 2, 1].map((n) => (
                    <li
                      key={n}
                      className="flex items-center gap-3 text-xs"
                    >
                      <span className="w-6 text-white/80">
                        {n} ★
                      </span>

                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
                        <span
                          className="block h-full rounded-full bg-surface"
                          style={{
                            width: `${
                              ((counts[n] ?? 0) / p.reviewCount) * 100
                            }%`,
                          }}
                        />
                      </span>

                      <span className="w-5 text-right text-white/70">
                        {counts[n] ?? 0}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Review list */}
            <ul className="space-y-6 md:col-span-2">
              {reviews.map((r) => (
                <li
                  key={r.id}
                  className="flex gap-4 border-b border-line pb-6 last:border-0"
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white"
                    aria-hidden="true"
                  >
                    {r.authorName.trim().charAt(0).toUpperCase()}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Stars value={r.rating} />

                      {r.title && (
                        <span className="text-sm font-semibold text-ink">
                          {r.title}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 whitespace-pre-line break-words text-sm leading-7 text-ink-soft">
                      {r.body}
                    </p>

                    <p className="mt-2 text-xs text-muted">
                      {r.authorName} ·{" "}
                      {new Date(r.createdAt).toLocaleDateString("en-IN", {
                        timeZone: "Asia/Kolkata",
                        dateStyle: "medium",
                      })}{" "}
                      ·{" "}
                      <span className="font-medium text-success">
                        Verified purchase
                      </span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Related products */}
      {related.length > 0 && (
        <section
          className="mt-16 border-t border-line pt-10"
          aria-labelledby="related-heading"
        >
          <p className={eyebrow}>More to discover</p>

          <h2
            id="related-heading"
            className={`${display} mb-6 mt-2 text-2xl font-extrabold tracking-tight text-ink`}
          >
            You may also like
          </h2>

          <ProductCarousel label="Related products">
            {related.map((r) => (
              <ProductCard key={r.id} product={r} />
            ))}
          </ProductCarousel>
        </section>
      )}

      <StickyBuyBar
        targetId="buy"
        productId={p.id}
        name={p.name}
        priceLabel={formatINR(p.price)}
        inStock={inStock}
      />
    </div>
  );
}
