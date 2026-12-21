import Link from "next/link";
import Price from "./Price";
import CardAddToCart from "./CardAddToCart";
import { discountPercent } from "@/lib/constants";
import { imageSrcSet, optimizeImage } from "@/lib/image";
import { ageLabel } from "@/lib/taxonomy";

type P = {
  id: string; slug: string; name: string; price: number; mrp?: number | null; image: string; imageAlt?: string | null; stock: number;
  brand?: string | null; avgRating?: number; reviewCount?: number; ageMinMonths?: number | null; ageMaxMonths?: number | null; skills?: string[];
  shortDescription?: string | null;
};

/** Why a product is shown in a given place. Passed by the page that knows it (e.g. the bestsellers row), never guessed. */
export type CardBadge = "Bestseller" | "New";

const tag = "rounded-full px-3 py-1.5 text-xs font-bold leading-none";

/**
 * Image-first card: a large rounded photo, the name, one short line on what the toy is good for, the age, the price,
 * and an Add to cart button. The photo link and the name link go to the same page (the photo link is hidden from
 * keyboard and screen readers). `priority` should be true only for the first card or two above the fold.
 * `quickAdd={false}` hides the button (e.g. in tight rails).
 */
export default function ProductCard({ product, priority = false, quickAdd = true, badge }: { product: P; priority?: boolean; tall?: boolean; quickAdd?: boolean; badge?: CardBadge }) {
  const off = discountPercent(product.price, product.mrp);
  const soldOut = product.stock <= 0;
  const age = ageLabel(product.ageMinMonths, product.ageMaxMonths);
  const low = !soldOut && product.stock <= 5;
  const href = `/products/${product.slug}`;
  const blurb = product.shortDescription?.trim();

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative">
        <div className="aspect-square overflow-hidden rounded-[1.75rem] bg-surface">
          <Link href={href} tabIndex={-1} aria-hidden className="block h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={optimizeImage(product.image, 600)} srcSet={imageSrcSet(product.image)}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" width={600} height={600}
              alt={product.imageAlt || (age ? `${product.name}, educational toy for ages ${age}` : product.name)}
              loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async"
              className={`h-full w-full object-contain p-3 transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04] ${soldOut ? "opacity-50 grayscale" : ""}`}
            />
          </Link>
        </div>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {soldOut && <span className={`${tag} bg-canvas text-ink`}>Sold out</span>}
          {!soldOut && badge === "Bestseller" && <span className={`${tag} bg-accent text-primary`}>Bestseller</span>}
          {!soldOut && badge === "New" && <span className={`${tag} bg-mint text-primary`}>New</span>}
          {!soldOut && off > 0 && <span className={`${tag} bg-primary text-on-primary`}>{off}% off</span>}
        </div>
      </div>

      <Link href={href} className="mt-4 flex flex-1 flex-col rounded-lg px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4">
        {age && <p className="text-[13px] font-semibold text-secondary">Ages {age}</p>}
        <h3 className="mt-1 line-clamp-2 font-heading text-[1.1rem] font-semibold leading-snug text-primary underline-offset-4 group-hover:underline sm:text-[1.2rem]">{product.name}</h3>
        {blurb && <p className="mt-1.5 line-clamp-2 text-[14px] leading-snug text-ink-soft">{blurb}</p>}
        <div className="mt-auto pt-3 text-[16px] text-ink"><Price price={product.price} mrp={product.mrp} /></div>
        {low && <p className="mt-1 text-[13px] font-medium text-danger">Only {product.stock} left</p>}
      </Link>

      {quickAdd && <CardAddToCart productId={product.id} name={product.name} soldOut={soldOut} />}
    </article>
  );
}
