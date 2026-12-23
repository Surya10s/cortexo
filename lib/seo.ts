import type { Metadata } from "next";
import { brand, spellName } from "@/theme/theme.config";
import { SORTS } from "./constants";
import { business, returnDays } from "./business";

export const siteUrl = () =>
  (process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    "http://localhost:3000").replace(/\/+$/, "");
export const absoluteUrl = (pathOrUrl: string) => (/^https?:\/\//i.test(pathOrUrl) ? pathOrUrl : `${siteUrl()}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`);

/** Trim to a search-snippet length at a word boundary. */
export function clip(text: string, max = 158): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), 40)).replace(/[,;:.\-–]+$/, "") + "…";
}

/** Falls back to the brand image, so a shared link never shows up without a picture on Facebook, Instagram or WhatsApp. */
export const ogImage = (img?: string | null) => [{ url: absoluteUrl(img || "/opengraph-image.png") }];

/** A page that sets its own openGraph replaces the root layout's, so the shared fields are repeated through this. */
export const OG_BASE = { type: "website" as const, siteName: brand.name, locale: "en_IN" };

// ---------------------------------------------------------------- listing pages: indexing policy
export type ListingQuery = Record<string, string | string[] | undefined>;
const FILTER_KEYS = ["q", "category", "age", "skill", "sort", "inStock", "min", "max", "rating"] as const;

/**
 * Base listing URLs are indexable. Pages that only add filters / sorting / search are near-duplicates of the base
 * page, so they are noindex,follow and point their canonical at the clean URL. Plain pagination stays indexable.
 */
export function listingSeo(basePath: string, sp: ListingQuery): Pick<Metadata, "alternates" | "robots"> {
  const filtered = FILTER_KEYS.some((k) => {
    const v = sp[k];
    return Array.isArray(v) ? v.length > 0 : !!v && !(k === "sort" && v === "popular");
  });
  const page = Math.max(1, parseInt(String(sp.page ?? "1"), 10) || 1);
  const canonical = !filtered && page > 1 ? `${basePath}?page=${Math.min(page, 500)}` : basePath;
  return { alternates: { canonical }, robots: filtered ? { index: false, follow: true } : { index: true, follow: true } };
}

export const sortLabel = (k: string) => (SORTS as Record<string, string>)[k];

// ---------------------------------------------------------------- JSON-LD builders
export const organizationLd = () => ({
  "@context": "https://schema.org", "@type": "Organization", name: brand.name, url: siteUrl(),
  logo: absoluteUrl("/brand/mark.png"),
  ...(process.env.NEXT_PUBLIC_SUPPORT_EMAIL ? { email: process.env.NEXT_PUBLIC_SUPPORT_EMAIL } : {}),
  ...(business.legalName ? { legalName: business.legalName } : {}), ...(business.phone ? { telephone: business.phone } : {}), ...(business.address ? { address: business.address } : {}),
});

export const websiteLd = () => ({
  "@context": "https://schema.org", "@type": "WebSite", name: brand.name, url: siteUrl(),
  potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${siteUrl()}/shop?q={search_term_string}` }, "query-input": "required name=search_term_string" },
});

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
});

export const faqLd = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const itemListLd = (name: string, items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org", "@type": "ItemList", name,
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: absoluteUrl(it.path) })),
});

export const articleLd = (a: { title: string; description: string; path: string; image?: string | null; published: string; modified: string }) => ({
  "@context": "https://schema.org", "@type": "Article", headline: a.title.slice(0, 110), description: a.description,
  mainEntityOfPage: absoluteUrl(a.path), datePublished: a.published, dateModified: a.modified,
  ...(a.image ? { image: [absoluteUrl(a.image)] } : {}),
  author: { "@type": "Organization", name: brand.name }, publisher: { "@type": "Organization", name: brand.name, logo: { "@type": "ImageObject", url: absoluteUrl("/brand/mark.png") } },
});

type PLd = {
  slug: string; name: string; description: string; images: string[]; sku?: string | null; brand?: string | null; price: number; inStock: boolean;
  avgRating: number; reviewCount: number; ageMinMonths?: number | null; ageMaxMonths?: number | null; materials?: string | null;
  freeShippingAbove: number; shippingFlat: number;
  reviews: { authorName: string; rating: number; title?: string | null; body: string; createdAt: string }[];
};

/** Product + Offer. AggregateRating / Review are emitted ONLY when real published reviews exist. */
export function productLd(p: PLd) {
  const days = returnDays();
  const valid = new Date(Date.now() + 90 * 864e5).toISOString().slice(0, 10);
  const ship = (value: string) => ({
    "@type": "OfferShippingDetails", shippingRate: { "@type": "MonetaryAmount", value, currency: "INR" },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
  });
  return {
    "@context": "https://schema.org", "@type": "Product", "@id": `${absoluteUrl(`/products/${p.slug}`)}#product`,
    name: p.name, description: p.description, image: p.images.map(absoluteUrl),
    ...(p.sku ? { sku: p.sku } : {}),
    ...(p.brand ? { brand: { "@type": "Brand", name: spellName(p.brand) } } : {}),
    ...(p.materials ? { material: p.materials } : {}),
    ...(p.ageMinMonths != null || p.ageMaxMonths != null
      ? { audience: { "@type": "PeopleAudience", ...(p.ageMinMonths != null ? { suggestedMinAge: Math.round((p.ageMinMonths / 12) * 100) / 100 } : {}), ...(p.ageMaxMonths != null ? { suggestedMaxAge: Math.round((p.ageMaxMonths / 12) * 100) / 100 } : {}) } }
      : {}),
    offers: {
      "@type": "Offer", url: absoluteUrl(`/products/${p.slug}`), priceCurrency: "INR", price: (p.price / 100).toFixed(2),
      priceValidUntil: valid, itemCondition: "https://schema.org/NewCondition",
      availability: p.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: brand.name },
      shippingDetails: p.price > p.freeShippingAbove ? ship("0.00") : ship((p.shippingFlat / 100).toFixed(2)),
      ...(days
        ? { hasMerchantReturnPolicy: { "@type": "MerchantReturnPolicy", applicableCountry: "IN", returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow", merchantReturnDays: days } }
        : {}),
    },
    ...(p.reviewCount > 0
      ? {
          aggregateRating: { "@type": "AggregateRating", ratingValue: Number(p.avgRating.toFixed(2)), reviewCount: p.reviewCount, bestRating: 5, worstRating: 1 },
          review: p.reviews.slice(0, 10).map((r) => ({
            "@type": "Review", author: { "@type": "Person", name: r.authorName }, datePublished: r.createdAt.slice(0, 10),
            reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
            ...(r.title ? { name: r.title } : {}), reviewBody: r.body,
          })),
        }
      : {}),
  };
}
