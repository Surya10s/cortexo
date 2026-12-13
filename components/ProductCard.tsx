import Link from "next/link";
import Price from "./Price";
import WishlistButton from "./WishlistButton";
import ShareButton from "./ShareButton";
import QuickAdd from "./QuickAdd";
import { discountPercent } from "@/lib/constants";
import { imageSrcSet, optimizeImage } from "@/lib/image";
import { ageLabel, skillBySlug } from "@/lib/taxonomy";

type P = {
  id: string; slug: string; name: string; price: number; mrp?: number | null; image: string; imageAlt?: string | null; stock: number;
  brand?: string | null; avgRating?: number; reviewCount?: number; ageMinMonths?: number | null; ageMaxMonths?: number | null; skills?: string[];
};

// Only on devices that can really hover (mouse / trackpad). Touch devices always see the controls.
const hoverReveal = "[@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100";
const badge = "rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none";

/**
 * Image-first card. The photo link and the name link go to the same page (the image link is hidden from keyboard and screen readers);
 * wishlist / share / quick-add are siblings, never nested inside a link, which keeps the HTML valid and every control touch-friendly.
 * `priority` should be true only for the first card or two above the fold.
 */
export default function ProductCard({ product, priority = false, tall = false, quickAdd = true }: { product: P; priority?: boolean; tall?: boolean; quickAdd?: boolean }) {
  const off = discountPercent(product.price, product.mrp);
  const soldOut = product.stock <= 0;
  const age = ageLabel(product.ageMinMonths, product.ageMaxMonths);
  const skill = skillBySlug(product.skills?.[0]);
  const low = !soldOut && product.stock <= 5;
  const sub = [age ? `Ages ${age}` : null, skill?.label.split(" & ")[0] ?? null].filter(Boolean).join(" · ");
  const href = `/products/${product.slug}`;
  const rating = product.avgRating ?? 0;

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative">
        {/* The clipping box holds only the photo; controls are siblings of it so the share menu is never cut off. */}
        <div className={`overflow-hidden rounded-2xl bg-ink/[0.04] ring-1 ring-inset ring-ink/[0.04] ${tall ? "aspect-[3/4]" : "aspect-[4/5]"}`}>
          <Link href={href} tabIndex={-1} aria-hidden className="block h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={optimizeImage(product.image, 600)} srcSet={imageSrcSet(product.image)}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" width={600} height={750}
              alt={product.imageAlt || (age ? `${product.name}, educational toy for ages ${age}` : product.name)}
              loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async"
              className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${soldOut ? "opacity-50 grayscale" : ""}`}
            />
          </Link>
        </div>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {soldOut && <span className={`${badge} bg-white/90 text-ink shadow-sm backdrop-blur`}>Sold out</span>}
          {!soldOut && off > 0 && <span className={`${badge} bg-ink text-white`}>−{off}%</span>}
          {low && <span className={`${badge} bg-white/90 text-ink shadow-sm backdrop-blur`}><span className="mr-1 inline-block h-1.5 w-1.5 -translate-y-px rounded-full bg-warning align-middle" aria-hidden="true" />Only {product.stock} left</span>}
        </div>

        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <WishlistButton productId={product.id} name={product.name} />
          <span className={`transition duration-200 [@media(hover:none)]:hidden ${hoverReveal}`}><ShareButton url={href} title={product.name} /></span>
        </div>

        {quickAdd && <QuickAdd productId={product.id} name={product.name} soldOut={soldOut} className={`transition duration-200 ${hoverReveal}`} />}
      </div>

      <Link href={href} className="mt-3.5 flex flex-1 flex-col rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4">
        {(product.brand || sub) && (
          <p className="truncate text-xs text-muted">
            {product.brand && <span className="font-medium text-ink-soft">{product.brand}</span>}
            {product.brand && sub && <span aria-hidden="true"> · </span>}
            {sub}
          </p>
        )}
        <h3 className="mt-1 line-clamp-2 text-sm font-medium leading-snug text-ink decoration-ink/30 underline-offset-4 group-hover:underline sm:text-[15px]">{product.name}</h3>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2.5">
          <span className="text-[15px] font-semibold text-ink"><Price price={product.price} mrp={product.mrp} /></span>
          {!!product.reviewCount && (
            <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted" aria-label={`Rated ${rating.toFixed(1)} out of 5 from ${product.reviewCount} reviews`}>
              <span aria-hidden="true" className="inline-flex items-center gap-1">
                <span className="text-warning">★</span>
                <b className="font-semibold text-ink">{rating.toFixed(1)}</b>
                <span>({product.reviewCount})</span>
              </span>
            </span>
          )}
        </div>
      </Link>
    </article>
  );
}