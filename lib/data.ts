import { unstable_cache } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { PAGE_SIZE, type SortKey } from "./constants";
import { CATALOG_TAG } from "./cache";

/**
 * Cached storefront reads. The shop used to hit the database on EVERY page view (force-dynamic); now a page is
 * served from cache and only re-queried when (a) 60s pass, or (b) something that changes it calls
 * revalidateCatalog() (admin edits, a payment that changes stock, a new review).
 *
 * unstable_cache stores JSON, so nothing returned here may contain a Date (it would come back as a string):
 * every query below selects plain fields only, and dates are converted to ISO strings explicitly.
 */
const SECONDS = 60;
const cached = <A extends unknown[], R>(fn: (...a: A) => Promise<R>, key: string) =>
  unstable_cache(fn, [key], { tags: [CATALOG_TAG], revalidate: SECONDS });

/** Only what a product card shows. (The old queries also pulled each product's full description.) */
const CARD = {
  id: true, slug: true, name: true, price: true, mrp: true, image: true, stock: true,
  brand: true, avgRating: true, reviewCount: true, shortDescription: true, isFeatured: true,
} satisfies Prisma.ProductSelect;
export type CardProduct = Prisma.ProductGetPayload<{ select: typeof CARD }>;

const CATEGORY = { id: true, slug: true, name: true, description: true, image: true } satisfies Prisma.CategorySelect;
const categoryOrder: Prisma.CategoryOrderByWithRelationInput[] = [{ sortOrder: "asc" }, { name: "asc" }];

export const getCategories = cached(
  () => prisma.category.findMany({ where: { isActive: true }, orderBy: categoryOrder, select: CATEGORY }),
  "categories",
);

export const getCategory = cached(async (slug: string) => {
  const c = await prisma.category.findUnique({ where: { slug }, select: { ...CATEGORY, isActive: true } });
  return c && c.isActive ? c : null;
}, "category");

export const getHomeData = cached(async () => {
  const withText = { ...CARD, description: true } satisfies Prisma.ProductSelect; // description feeds the hero slide text
  const [categories, featured, latest, topRated] = await Promise.all([
    prisma.category.findMany({ where: { isActive: true }, orderBy: categoryOrder, select: CATEGORY }),
    prisma.product.findMany({ where: { isActive: true, isFeatured: true }, orderBy: { updatedAt: "desc" }, take: 10, select: withText }),
    prisma.product.findMany({ where: { isActive: true }, orderBy: { createdAt: "desc" }, take: 8, select: withText }),
    prisma.product.findMany({ where: { isActive: true, reviewCount: { gt: 0 } }, orderBy: [{ avgRating: "desc" }, { reviewCount: "desc" }], take: 10, select: CARD }),
  ]);
  return { categories, featured, latest, topRated };
}, "home");

const PRODUCT_PAGE = {
  id: true, slug: true, name: true, shortDescription: true, description: true, specs: true, brand: true, sku: true,
  price: true, mrp: true, image: true, stock: true, avgRating: true, reviewCount: true, categoryId: true, isActive: true,
  category: { select: { slug: true, name: true } },
  images: { orderBy: { sortOrder: "asc" as const }, select: { url: true, alt: true } },
} satisfies Prisma.ProductSelect;

/** Everything the product page needs, in ONE cache entry (was 3 sequential DB round trips per view). */
export const getProductPage = cached(async (slug: string) => {
  const product = await prisma.product.findUnique({ where: { slug }, select: PRODUCT_PAGE });
  if (!product || !product.isActive) return null;
  const published = { productId: product.id, status: "PUBLISHED" as const };
  const [reviews, dist, related] = await Promise.all([
    prisma.review.findMany({
      where: published, orderBy: { createdAt: "desc" }, take: 50,
      select: { id: true, authorName: true, rating: true, title: true, body: true, createdAt: true },
    }),
    prisma.review.groupBy({ by: ["rating"], where: published, _count: { rating: true } }),
    prisma.product.findMany({
      where: { isActive: true, id: { not: product.id }, ...(product.categoryId ? { categoryId: product.categoryId } : {}) },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }], take: 8, select: CARD,
    }),
  ]);
  return {
    product,
    reviews: reviews.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
    counts: Object.fromEntries(dist.map((d) => [d.rating, d._count.rating])) as Record<number, number>,
    related,
  };
}, "product-page");

// ---------------------------------------------------------------- listing (shop + category pages)
export type ListingOpts = { q: string; slug?: string; sort: SortKey; page: number; inStock: boolean; min?: number; max?: number };

async function queryListing(o: ListingOpts) {
  const where: Prisma.ProductWhereInput = { isActive: true };
  if (o.slug) where.category = { slug: o.slug, isActive: true };
  if (o.q) {
    const c = { contains: o.q, mode: "insensitive" as const };
    where.OR = [{ name: c }, { brand: c }, { shortDescription: c }, { description: c }, { sku: c }];
  }
  if (o.inStock) where.stock = { gt: 0 };
  if (o.min !== undefined || o.max !== undefined) {
    where.price = { ...(o.min !== undefined ? { gte: o.min } : {}), ...(o.max !== undefined ? { lte: o.max } : {}) };
  }
  const orderBy: Prisma.ProductOrderByWithRelationInput[] =
    o.sort === "price_asc" ? [{ price: "asc" }]
    : o.sort === "price_desc" ? [{ price: "desc" }]
    : o.sort === "rating" ? [{ avgRating: "desc" }, { reviewCount: "desc" }]
    : [{ createdAt: "desc" }];
  const [products, total] = await Promise.all([
    prisma.product.findMany({ where, orderBy, skip: (o.page - 1) * PAGE_SIZE, take: PAGE_SIZE, select: CARD }),
    prisma.product.count({ where }),
  ]);
  return { products, total };
}
const cachedListing = cached(queryListing, "listing");

/**
 * Browsing (category / sort / page / in-stock) is cached. Free-text search and price filters have unlimited
 * possible values, so they are NOT cached (otherwise anyone could fill the cache with junk queries).
 */
export const getListing = (o: ListingOpts) =>
  o.q || o.min !== undefined || o.max !== undefined ? queryListing(o) : cachedListing(o);

export const getSitemapData = unstable_cache(
  async () => {
    const [products, categories] = await Promise.all([
      prisma.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
      prisma.category.findMany({ where: { isActive: true }, select: { slug: true } }),
    ]);
    return { products: products.map((p) => ({ slug: p.slug, updatedAt: p.updatedAt.toISOString() })), categories };
  },
  ["sitemap"],
  { tags: [CATALOG_TAG], revalidate: 3600 },
);
