import Link from "next/link";
import { RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { FREE_SHIPPING_ABOVE_PAISE, formatINR } from "@/lib/constants";
import { optimizeImage } from "@/lib/image";
import type { HeroPhoto } from "@/lib/banners";

/**
 * Editorial hero: one strong line of type on the left; on the right, three photos framed as shape-sorter pieces
 * (arch, circle, quarter-round) with a solid yellow ball and a green block, the brand's only decoration.
 * `photos` are your lifestyle photos first (lib/banners.ts), topped up with product photos so no frame is ever empty.
 */
export default function Hero({ photos }: { photos: HeroPhoto[] }) {
  const [a, b, c] = photos;
  const frame = "absolute overflow-hidden";
  const img = (p: HeroPhoto | undefined, w: number, first = false) =>
    p ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={optimizeImage(p.src, w)} alt={p.alt} width={w} height={w} decoding="async"
        loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} className="h-full w-full object-cover mix-blend-multiply" />
    ) : null;

  return (
    <section aria-labelledby="hero-h" className="container-x grid items-center gap-10 pb-6 pt-8 sm:pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-10 lg:pt-16">
      <div>
        <h1 id="hero-h" className="display-xl max-w-[11ch] text-ink">Less scrolling. More discovering.</h1>
        <p className="lede mt-6 max-w-[42ch] text-ink-soft">
          Thoughtfully curated toys that inspire little minds to explore, create and grow.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/shop" className="btn btn-primary px-7">Shop now</Link>
          <Link href="#shop-by-age" className="btn btn-outline px-7">Explore by age</Link>
        </div>
        <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-ink-soft">
          <li className="flex items-center gap-2"><Truck className="h-[18px] w-[18px] text-primary" aria-hidden="true" />Free shipping above {formatINR(FREE_SHIPPING_ABOVE_PAISE)}</li>
          <li className="flex items-center gap-2"><RotateCcw className="h-[18px] w-[18px] text-primary" aria-hidden="true" />Easy returns</li>
          <li className="flex items-center gap-2"><ShieldCheck className="h-[18px] w-[18px] text-primary" aria-hidden="true" />Secure UPI checkout</li>
        </ul>
      </div>

      {/* Shape-sorter composition */}
      <div className="relative mx-auto aspect-[10/9] w-full max-w-[560px] lg:max-w-none">
        <div className={`${frame} bottom-0 left-0 h-[86%] w-[56%] bg-sky shape-arch`}>{img(a, 900, true)}</div>
        <div className={`${frame} right-[2%] top-[2%] aspect-square w-[38%] bg-butter shape-circle`}>{img(b, 600)}</div>
        <div className={`${frame} bottom-0 right-0 aspect-square w-[40%] bg-blush shape-quarter-l`}>{img(c, 600)}</div>
        <span className="absolute left-[44%] top-[2%] aspect-square w-[11%] rounded-full bg-sun" />
        <span className="absolute bottom-[44%] right-[42.5%] hidden aspect-square w-[7%] rounded-md bg-secondary sm:block" />
      </div>
    </section>
  );
}
