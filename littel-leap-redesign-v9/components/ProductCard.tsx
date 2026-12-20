import Link from "next/link";
import Price from "./Price";
import WishlistButton from "./WishlistButton";
import QuickAdd from "./QuickAdd";
import { discountPercent } from "@/lib/constants";
import { imageSrcSet, optimizeImage } from "@/lib/image";
import { ageLabel } from "@/lib/taxonomy";

type P = {
  id: string; slug: string; name: string; price: number; mrp?: number | null; image: string; imageAlt?: string | null; stock: number;
  brand?: string | null; avgRating?: number; reviewCount?: number; ageMinMonths?: number | null; ageMaxMonths?: number | null; skills?: string[];
};

/** Why a product is shown in a given place. Passed by the page that knows it (e.g. the bestsellers row), never guessed. */
export type CardBadge = "Bestseller" | "New";

const hoverReveal = "[@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100";
const tag = "rounded-full px-2.5 py-1 text-xs font-semibold leading-none";

/**
 * Image-first card. The photo link and the name link go to the same page (the photo link is hidden from keyboard and screen readers);
 * wishlist and quick-add are siblings, never nested inside a link, which keeps the HTML valid and every control touch-friendly.
 * `priority` should be true only for the first card or two above the fold.
 */
export default function ProductCard({ product, priority = false, quickAdd = true, badge }: { product: P; priority?: boolean; tall?: boolean; quickAdd?: boolean; badge?: CardBadge }) {
  const off = discountPercent(product.price, product.mrp);
  const soldOut = product.stock <= 0;
  const age = ageLabel(product.ageMinMonths, product.ageMaxMonths);
  const low = !soldOut && product.stock <= 5;
  const href = `/products/${product.slug}`;
  const rating = product.avgRating ?? 0;

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative">
        <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-surface">
          <Link href={href} tabIndex={-1} aria-hidden className="block h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={optimizeImage(product.image, 600)} srcSet={imageSrcSet(product.image)}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" width={600} height={750}
              alt={product.imageAlt || (age ? `${product.name}, educational toy for ages ${age}` : product.name)}
              loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async"
              className={`h-full w-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04] ${soldOut ? "opacity-50 grayscale" : ""}`}
            />
          </Link>
        </div>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {soldOut && <span className={`${tag} bg-surface text-ink`}>Sold out</span>}
          {!soldOut && badge === "Bestseller" && <span className={`${tag} bg-sun text-ink`}>Bestseller</span>}
          {!soldOut && badge === "New" && <span className={`${tag} bg-accent text-ink`}>New</span>}
          {!soldOut && off > 0 && <span className={`${tag} bg-primary text-on-primary`}>{off}% off</span>}
        </div>

        <div className="absolute right-3 top-3">
          <WishlistButton productId={product.id} name={product.name} />
        </div>

        {quickAdd && <QuickAdd productId={product.id} name={product.name} soldOut={soldOut} className={`transition duration-200 ${hoverReveal}`} />}
      </div>

      <Link href={href} className="mt-3 flex flex-1 flex-col rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4">
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-ink decoration-primary/40 underline-offset-4 group-hover:underline">{product.name}</h3>
        {age && <p className="mt-1 text-[13px] text-muted">Ages {age}</p>}
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 pt-2">
          <span className="text-[15px] text-ink"><Price price={product.price} mrp={product.mrp} /></span>
          {!!product.reviewCount && (
            <span className="inline-flex shrink-0 items-center gap-1 text-[13px] text-muted" aria-label={`Rated ${rating.toFixed(1)} out of 5 from ${product.reviewCount} reviews`}>
              <span aria-hidden="true" className="text-warning">★</span>
              <span aria-hidden="true"><b className="font-semibold text-ink">{rating.toFixed(1)}</b> ({product.reviewCount})</span>
            </span>
          )}
        </div>
        {low && <p className="mt-1 text-[13px] font-medium text-danger">Only {product.stock} left</p>}
      </Link>
    </article>
  );
}
