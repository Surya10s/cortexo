import Link from "next/link";
import Price from "./Price";
import Stars from "./Stars";
import { discountPercent } from "@/lib/constants";
import { imageSrcSet, optimizeImage } from "@/lib/image";

type P = {
  slug: string; name: string; price: number; mrp?: number | null; image: string; stock: number;
  brand?: string | null; avgRating?: number; reviewCount?: number;
};

export default function ProductCard({ product }: { product: P }) {
  const off = discountPercent(product.price, product.mrp);
  const soldOut = product.stock <= 0;
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-4"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-stone-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={optimizeImage(product.image, 600)}
          srcSet={imageSrcSet(product.image)}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          width={600}
          height={750}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className={`h-full w-full object-cover transition duration-700 group-hover:scale-105 ${soldOut ? "opacity-60" : ""}`}
        />
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {soldOut && <span className="rounded-full bg-black px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">Sold out</span>}
          {!soldOut && off > 0 && <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-black shadow-sm">{off}% off</span>}
        </div>
        <span className="absolute inset-x-3 bottom-3 translate-y-2 rounded-full bg-white/95 py-2.5 text-center text-xs font-semibold text-black opacity-0 shadow-lg backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
          View product
        </span>
      </div>

      <div className="pt-3">
        {product.brand && <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-stone-500">{product.brand}</p>}
        <h3 className="mt-0.5 truncate text-sm font-medium text-stone-900">{product.name}</h3>
        {!!product.reviewCount && (
          <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
            <Stars value={product.avgRating ?? 0} className="text-sm" /> {(product.avgRating ?? 0).toFixed(1)} ({product.reviewCount})
          </p>
        )}
        <p className="mt-1.5 text-sm"><Price price={product.price} mrp={product.mrp} /></p>
      </div>
    </Link>
  );
}