import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { BESTSELLER_MIN_SOLD, MIN_PRICE_PAISE, ON_SALE, PAGE_SIZE, PAID_STATUSES } from "./constants";
import { CATALOG_TAG } from "./cache";
import { AGE_GUIDES } from "./ageGuides";
import { AGE_GROUPS, SKILLS, ageFit, ageGroupBySlug, ageGroupWhere, inAgeGroupSql, matchesAgeGroup } from "./taxonomy";
import { buildOrderBy, buildWhere, matchTaxonomy, type ListingFilters } from "./search";

/**
 * Cached storefront reads. A page is served from cache and only re-queried when (a) 60s pass, or (b) something that
 * changes it calls revalidateCatalog() (admin edits, a payment that changes stock, a new review).
 *
 * unstable_cache stores JSON, so nothing returned here may contain a Date: queries select plain fields only and
 * dates are converted to ISO strings explicitly.
 */
// Safety net only: every change (admin edit, payment, review) refreshes the cache at once via revalidateCatalog().
const SECONDS = 3600;
/**
 * React cache() on top: Navbar, Footer and the page all ask for categories / counts / articles in the same render.
 * unstable_cache alone does not share an in-flight miss, so a cold cache ran each query 2-3 times at once.
 */
const cached = <A extends unknown[], R>(fn: (...a: A) => Promise<R>, key: string) =>
  cache(unstable_cache(fn, [key], { tags: [CATALOG_TAG], revalidate: SECONDS }));

const PAID = PAID_STATUSES;

/** Only what a product card shows. */
const CARD = {
  id: true, slug: true, name: true, price: true, mrp: true, image: true, imageAlt: true, stock: true,
  brand: true, avgRating: true, reviewCount: true, shortDescription: true, isFeatured: true,
  ageMinMonths: true, ageMaxMonths: true, skills: true, categoryId: true,
} satisfies Prisma.ProductSelect;
export type CardProduct = Prisma.ProductGetPayload<{ select: typeof CARD }>;

const CATEGORY = { id: true, slug: true, name: true, description: true, image: true } satisfies Prisma.CategorySelect;
const categoryOrder: Prisma.CategoryOrderByWithRelationInput[] = [{ sortOrder: "asc" }, { name: "asc" }];
const active = { isActive: true } as const; // categories and collections
const onSale = ON_SALE; // toys

export const getCategories = cached(
  () => prisma.category.findMany({ where: active, orderBy: categoryOrder, select: CATEGORY }),
  "categories",
);

export const getCategory = cached(async (slug: string) => {
  const c = await prisma.category.findUnique({ where: { slug }, select: { ...CATEGORY, isActive: true } });
  return c && c.isActive ? c : null;
}, "category");

/** How many active products each age band / skill has. Hub pages with none are not linked or put in the sitemap. */

export const getTaxonomyCounts = cached(async () => {
  // One small query instead of one COUNT per age band and skill (13 round trips). Same rules as ageGroupWhere().
  const rows = await prisma.product.findMany({
    where: onSale,
    select: { ageMinMonths: true, ageMaxMonths: true, skills: true },
  });
  const ages = Object.fromEntries(
    AGE_GROUPS.map((g) => [g.slug, rows.filter((r) => inAgeGroupSql(r.ageMinMonths, r.ageMaxMonths, g)).length]),
  ) as Record<string, number>;
  const skills = Object.fromEntries(
    SKILLS.map((s) => [s.slug, rows.filter((r) => r.skills.includes(s.slug)).length]),
  ) as Record<string, number>;
  return { ages, skills };
}, "taxonomy-counts");


// ---------------------------------------------------------------- collections
const COLLECTION = { id: true, slug: true, name: true, tagline: true, description: true, image: true, imageAlt: true, seoTitle: true, seoDescription: true } satisfies Prisma.CollectionSelect;
const inCollection = (collectionId: string) => ({ collections: { some: { collectionId } } });

export const getCollections = cached(async () => {
  const rows = await prisma.collection.findMany({
    where: { ...active, products: { some: { product: onSale } } }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { ...COLLECTION, showOnHome: true, _count: { select: { products: true } } },
  });
  return rows;
}, "collections");

export const getCollection = cached(async (slug: string) => {
  const c = await prisma.collection.findUnique({ where: { slug }, select: { ...COLLECTION, isActive: true } });
  if (!c || !c.isActive) return null;
  const products = await prisma.product.findMany({
    where: { ...onSale, ...inCollection(c.id) }, select: CARD, take: 60,
    orderBy: [{ collections: { _count: "desc" } }, { createdAt: "desc" }],
  });
  return { collection: c, products };
}, "collection");

/** Every active toy, bestsellers first, with only what the homepage pictures and the birthday finder need. */
const SHELF = { id: true, slug: true, name: true, image: true, stock: true, ageMinMonths: true, ageMaxMonths: true, skills: true } satisfies Prisma.ProductSelect;
export type ShelfToy = Prisma.ProductGetPayload<{ select: typeof SHELF }>;
export const getShelf = cached(
  () => prisma.product.findMany({ where: onSale, orderBy: [{ soldCount: "desc" }, { createdAt: "desc" }], take: 200, select: SHELF }),
  "shelf",
);

/** Toys whose recommended age includes a child of exactly this many years, best match first (the /toys-for pages). */
export const getToysForYears = cached(async (years: number) => {
  const m = years * 12;
  const rows = await prisma.product.findMany({
    where: { ...onSale, ageMinMonths: { lte: m }, OR: [{ ageMaxMonths: null }, { ageMaxMonths: { gt: m } }] },
    orderBy: [{ isFeatured: "desc" }, { soldCount: "desc" }, { createdAt: "desc" }], take: 60, select: CARD,
  });
  return rows.sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || (b.ageMinMonths ?? 0) - (a.ageMinMonths ?? 0));
}, "toys-for-years");

// ---------------------------------------------------------------- home
export const getHomeData = cached(async () => {
  const since = new Date(Date.now() - 30 * 864e5);
  const [categories, featured, latest, bestSellers, favourites, trendingRows, collections, testimonials, counts] = await Promise.all([
    prisma.category.findMany({ where: active, orderBy: categoryOrder, select: CATEGORY }),
    prisma.product.findMany({ where: { ...onSale, isFeatured: true }, orderBy: { updatedAt: "desc" }, take: 8, select: CARD }),
    prisma.product.findMany({ where: onSale, orderBy: { createdAt: "desc" }, take: 8, select: CARD }),
    prisma.product.findMany({ where: { ...onSale, soldCount: { gte: BESTSELLER_MIN_SOLD } }, orderBy: [{ soldCount: "desc" }, { createdAt: "desc" }], take: 8, select: CARD }),
    prisma.product.findMany({ where: { ...onSale, reviewCount: { gt: 0 }, avgRating: { gte: 4 } }, orderBy: [{ avgRating: "desc" }, { reviewCount: "desc" }], take: 8, select: CARD }),
    prisma.orderItem.groupBy({
      by: ["productId"], where: { order: { status: { in: [...PAID] }, createdAt: { gte: since } }, product: onSale },
      _sum: { quantity: true }, orderBy: { _sum: { quantity: "desc" } }, take: 8,
    }),
    prisma.collection.findMany({
      where: { ...active, showOnHome: true, products: { some: { product: onSale } } }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }], take: 4,
      select: { ...COLLECTION, products: { where: { product: onSale }, orderBy: { sortOrder: "asc" }, take: 8, select: { product: { select: CARD } } } },
    }),
    prisma.review.findMany({
      where: { status: "PUBLISHED", rating: { gte: 4 }, product: onSale }, orderBy: [{ createdAt: "desc" }], take: 40,
      select: { id: true, authorName: true, rating: true, title: true, body: true, product: { select: { name: true, slug: true } } },
    }),
    getTaxonomyCounts(),
  ]);
  const ids = trendingRows.map((r) => r.productId);
  const trendingProducts = ids.length ? await prisma.product.findMany({ where: { ...onSale, id: { in: ids } }, select: CARD }) : [];
  const trending = ids.map((id) => trendingProducts.find((p) => p.id === id)).filter((p): p is CardProduct => !!p);
  return {
    categories, featured, latest, bestSellers, favourites, trending,
    collections: collections.map((c) => ({ ...c, products: c.products.map((x) => x.product) })),
    testimonials: testimonials.filter((r) => r.body.trim().length >= 40).slice(0, 6),
    counts,
  };
}, "home");

// ---------------------------------------------------------------- product page
const PRODUCT_PAGE = {
  id: true, slug: true, name: true, shortDescription: true, description: true, specs: true, brand: true, sku: true,
  price: true, mrp: true, image: true, imageAlt: true, stock: true, avgRating: true, reviewCount: true, categoryId: true, isActive: true,
  ageMinMonths: true, ageMaxMonths: true, skills: true, benefits: true, howToPlay: true, playIdeas: true, inTheBox: true,
  safetyInfo: true, materials: true, dimensions: true, videoUrl: true, faqs: true, seoTitle: true, seoDescription: true,
  category: { select: { slug: true, name: true } },
  images: { orderBy: { sortOrder: "asc" as const }, select: { url: true, alt: true } },
} satisfies Prisma.ProductSelect;

/** Same category > shared skills > overlapping age. Pure so it can be tested. */
export function similarityScore(base: { categoryId: string | null; skills: string[]; ageMinMonths: number | null; ageMaxMonths: number | null },
  c: { categoryId: string | null; skills: string[]; ageMinMonths: number | null; ageMaxMonths: number | null }) {
  let s = 0;
  if (base.categoryId && c.categoryId === base.categoryId) s += 2;
  s += c.skills.filter((k) => base.skills.includes(k)).length * 1.5;
  const g = AGE_GROUPS.some((a) => matchesAgeGroup(base.ageMinMonths, base.ageMaxMonths, a) && matchesAgeGroup(c.ageMinMonths, c.ageMaxMonths, a));
  if (g) s += 1;
  return s;
}

/** Everything the product page needs in ONE cache entry. */
export const getProductPage = cached(async (slug: string) => {
  const product = await prisma.product.findUnique({ where: { slug }, select: PRODUCT_PAGE });
  if (!product || !product.isActive || product.price < MIN_PRICE_PAISE) return null;
  const published = { productId: product.id, status: "PUBLISHED" as const };
  const sim: Prisma.ProductWhereInput[] = [];
  if (product.categoryId) sim.push({ categoryId: product.categoryId });
  if (product.skills.length) sim.push({ skills: { hasSome: product.skills } });

  const [reviews, dist, candidates, together] = await Promise.all([
    prisma.review.findMany({
      where: published, orderBy: { createdAt: "desc" }, take: 50,
      select: { id: true, authorName: true, rating: true, title: true, body: true, createdAt: true },
    }),
    prisma.review.groupBy({ by: ["rating"], where: published, _count: { rating: true } }),
    sim.length
      ? prisma.product.findMany({ where: { ...onSale, id: { not: product.id }, OR: sim }, orderBy: [{ soldCount: "desc" }, { createdAt: "desc" }], take: 30, select: CARD })
      : prisma.product.findMany({ where: { ...onSale, id: { not: product.id } }, orderBy: [{ soldCount: "desc" }, { createdAt: "desc" }], take: 8, select: CARD }),
    // Real purchase data: what customers bought in the same order as this product.
    prisma.orderItem.groupBy({
      by: ["productId"], where: { productId: { not: product.id }, order: { status: { in: [...PAID] }, items: { some: { productId: product.id } } } },
      _sum: { quantity: true }, orderBy: { _sum: { quantity: "desc" } }, take: 6,
    }),
  ]);
  const similar = candidates
    .map((c) => ({ c, s: similarityScore(product, c) }))
    .sort((a, b) => b.s - a.s).slice(0, 8).map((x) => x.c);
  const togetherIds = together.map((t) => t.productId);
  const togetherProducts = togetherIds.length
    ? await prisma.product.findMany({ where: { ...onSale, id: { in: togetherIds }, stock: { gt: 0 } }, select: CARD })
    : [];
  const boughtTogether = togetherIds.map((id) => togetherProducts.find((p) => p.id === id)).filter((p): p is CardProduct => !!p).slice(0, 2);
  return {
    product,
    reviews: reviews.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
    counts: Object.fromEntries(dist.map((d) => [d.rating, d._count.rating])) as Record<number, number>,
    similar, boughtTogether,
  };
}, "product-page");

// ---------------------------------------------------------------- listing
async function queryListing(f: ListingFilters) {
  const where = buildWhere(f);
  const group = f.sort === "popular" ? ageGroupBySlug(f.age) : undefined;
  if (group) {
    // On an age page the best match comes first: toys made mostly for this age, then toys that only overlap it.
    const all = await prisma.product.findMany({ where, orderBy: buildOrderBy(f.sort), take: 200, select: CARD });
    const ranked = all.map((p) => ({ p, fit: (p.stock > 0 ? 1 : 0) + ageFit(p.ageMinMonths, p.ageMaxMonths, group) })).sort((a, b) => b.fit - a.fit).map((x) => x.p);
    return { products: ranked.slice((f.page - 1) * PAGE_SIZE, f.page * PAGE_SIZE), total: all.length };
  }
  const [products, total] = await Promise.all([
    prisma.product.findMany({ where, orderBy: buildOrderBy(f.sort), skip: (f.page - 1) * PAGE_SIZE, take: PAGE_SIZE, select: CARD }),
    prisma.product.count({ where }),
  ]);
  return { products, total };
}
const cachedListing = cached(queryListing, "listing");

/** Browsing by validated category / age / skill / sort / page is cached. Free text and price ranges are unbounded, so they are not. */
export const getListing = (f: ListingFilters) =>
  f.q || f.min !== undefined || f.max !== undefined ? queryListing(f) : cachedListing(f);

// ---------------------------------------------------------------- search suggestions (never cached)
export async function getSuggestions(q: string) {
  const term = q.trim().slice(0, 60);
  if (term.length < 2) return { products: [], categories: [], skills: [], ages: [] };
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ where: buildWhere({ q: term, sort: "popular", page: 1 }), orderBy: buildOrderBy("popular"), take: 5, select: { slug: true, name: true, price: true, image: true, imageAlt: true } }),
    prisma.category.findMany({ where: { ...active, name: { contains: term, mode: "insensitive" } }, take: 3, select: { slug: true, name: true } }),
  ]);
  return { products, categories, ...matchTaxonomy(term) };
}

/** Cards for wishlist / recently viewed (ids come from the browser, so cap and validate). */
export async function getCardsByIds(ids: string[]) {
  const clean = [...new Set(ids.filter((i) => /^[a-z0-9]{10,40}$/i.test(i)))].slice(0, 24);
  if (!clean.length) return [];
  const rows = await prisma.product.findMany({ where: { ...onSale, id: { in: clean } }, select: CARD });
  return clean.map((id) => rows.find((r) => r.id === id)).filter((r): r is CardProduct => !!r);
}

// ---------------------------------------------------------------- learning hub
const ARTICLE_CARD = { slug: true, title: true, excerpt: true, coverImage: true, coverAlt: true, topic: true, ageGroup: true, skill: true } satisfies Prisma.ArticleSelect;

export const getArticles = cached(async () => {
  const rows = await prisma.article.findMany({ where: { isPublished: true }, orderBy: { publishedAt: "desc" }, select: { ...ARTICLE_CARD, publishedAt: true, body: true } });
  return rows.map(({ body, publishedAt, ...r }) => ({ ...r, publishedAt: publishedAt?.toISOString() ?? null, minutes: Math.max(1, Math.round(body.split(/\s+/).length / 200)) }));
}, "articles");

export const getArticle = cached(async (slug: string) => {
  const a = await prisma.article.findUnique({ where: { slug } });
  if (!a || !a.isPublished) return null;
  const or: Prisma.ProductWhereInput[] = [];
  if (a.productSlugs.length) or.push({ slug: { in: a.productSlugs } });
  if (a.ageGroup) { const g = AGE_GROUPS.find((x) => x.slug === a.ageGroup); if (g) or.push(ageGroupWhere(g) as Prisma.ProductWhereInput); }
  if (a.skill) or.push({ skills: { has: a.skill } });
  const products = or.length ? await prisma.product.findMany({ where: { ...onSale, OR: or }, orderBy: [{ soldCount: "desc" }, { createdAt: "desc" }], take: 8, select: CARD }) : [];
  const more = await prisma.article.findMany({ where: { isPublished: true, slug: { not: slug } }, orderBy: { publishedAt: "desc" }, take: 3, select: ARTICLE_CARD });
  const { publishedAt, createdAt, updatedAt, ...rest } = a;
  return { article: { ...rest, publishedAt: (publishedAt ?? createdAt).toISOString(), updatedAt: updatedAt.toISOString() }, products, more };
}, "article");

// ---------------------------------------------------------------- sitemap
export const getSitemapData = unstable_cache(
  async () => {
    const [products, categories, collections, articles, counts] = await Promise.all([
      prisma.product.findMany({ where: onSale, select: { slug: true, updatedAt: true } }),
      prisma.category.findMany({ where: active, select: { slug: true } }),
      prisma.collection.findMany({ where: { ...active, products: { some: { product: onSale } } }, select: { slug: true, updatedAt: true } }),
      prisma.article.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true } }),
      getTaxonomyCounts(),
    ]);
    const guideYears = (await Promise.all(AGE_GUIDES.map(async (g) => ((await getToysForYears(g.years)).length ? g.years : 0)))).filter(Boolean);
    return {
      guideYears,
      products: products.map((p) => ({ slug: p.slug, updatedAt: p.updatedAt.toISOString() })), categories,
      collections: collections.map((c) => ({ slug: c.slug, updatedAt: c.updatedAt.toISOString() })),
      articles: articles.map((a) => ({ slug: a.slug, updatedAt: a.updatedAt.toISOString() })),
      ages: AGE_GROUPS.filter((g) => counts.ages[g.slug] > 0).map((g) => g.slug),
      skills: SKILLS.filter((s) => counts.skills[s.slug] > 0).map((s) => s.slug),
    };
  },
  ["sitemap"],
  { tags: [CATALOG_TAG], revalidate: 3600 },
);
