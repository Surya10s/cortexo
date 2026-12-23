import Link from "next/link";
import Price from "./Price";
import Stars from "./Stars";
import CardAddToCart from "./CardAddToCart";
import { discountPercent } from "@/lib/constants";
import { imageSrcSet, optimizeImage } from "@/lib/image";
import { ageLabel, skillBySlug } from "@/lib/taxonomy";

type P = {
  id: string; slug: string; name: string; price: number; mrp?: number | null; image: string; imageAlt?: string | null; stock: number;
  brand?: string | null; avgRating?: number; reviewCount?: number; ageMinMonths?: number | null; ageMaxMonths?: number | null; skills?: string[];
  shortDescription?: string | null;
};

/** Why a product is shown in a given place. Passed by the page that knows it (e.g. the bestsellers row), never guessed. */
export type CardBadge = "Bestseller" | "New";

const tag = "rounded-full px-2.5 py-1.5 text-xs font-bold leading-none";

/**
 * Image-first card: photo, age and main skill, name, what it is good for, price and an Add to cart button. The photo link and the name link go to the same page (the photo
 * link is hidden from keyboard and screen readers). `priority` should be true only for the first cards of a listing page.
 */
export default function ProductCard({ product, priority = false, quickAdd = true, badge }: { product: P; priority?: boolean; tall?: boolean; quickAdd?: boolean; badge?: CardBadge }) {
  const off = discountPercent(product.price, product.mrp);
  const soldOut = product.stock <= 0;
  const age = ageLabel(product.ageMinMonths, product.ageMaxMonths);
  const skill = skillBySlug(product.skills?.[0])?.label.split(" & ")[0];
  const low = !soldOut && product.stock <= 5;
  const href = `/products/${product.slug}`;

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative">
        <div className="photo-tile aspect-square">
          <Link href={href} tabIndex={-1} aria-hidden className="block h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={optimizeImage(product.image, 384)} srcSet={imageSrcSet(product.image, [256, 384, 640])}
              sizes="(min-width: 1024px) 23vw, (min-width: 768px) 31vw, 46vw" width={600} height={600}
              alt={product.imageAlt || (age ? `${product.name}, educational toy for ages ${age}` : product.name)}
              loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async"
              className={`h-full w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04] ${soldOut ? "opacity-50 grayscale" : ""}`}
            />
          </Link>
        </div>
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {soldOut && <span className={`${tag} bg-ink text-white`}>Sold out</span>}
          {!soldOut && badge === "Bestseller" && <span className={`${tag} bg-sun text-ink`}>Bestseller</span>}
          {!soldOut && badge === "New" && <span className={`${tag} bg-mint text-ink`}>New</span>}
          {!soldOut && off > 0 && <span className={`${tag} bg-primary text-on-primary`}>{off}% off</span>}
        </div>
      </div>

      <Link href={href} className="mt-3 flex flex-1 flex-col rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4">
        {(age || skill) && <p className="text-[13px] font-semibold leading-snug text-secondary">{[age && `Ages ${age}`, skill].filter(Boolean).join(" · ")}</p>}
        <h3 className="mt-0.5 line-clamp-2 text-[15px] font-semibold leading-snug text-ink underline-offset-4 group-hover:underline sm:text-base">{product.name}</h3>
        {product.shortDescription && <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-ink-soft sm:text-sm">{product.shortDescription}</p>}
        {(product.reviewCount ?? 0) > 0 && <p className="mt-1 flex items-center gap-1.5 text-[13px] text-muted"><Stars value={product.avgRating} className="text-sm" />({product.reviewCount})</p>}
        <div className="mt-auto pt-2 text-lg text-ink"><Price price={product.price} mrp={product.mrp} showOff={false} /></div>
        {low && <p className="mt-0.5 text-[13px] font-medium text-danger">Only {product.stock} left</p>}
      </Link>

      {quickAdd && <CardAddToCart productId={product.id} name={product.name} price={product.price} soldOut={soldOut} />}
    </article>
  );
}
