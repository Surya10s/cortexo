import Link from "next/link";
import { Cake } from "lucide-react";
import ToyArt from "./ToyArt";
import { HERO_ALT, HERO_PHOTO, HERO_PHOTO_MOBILE } from "@/lib/banners";
import { imageSrcSet, optimizeImage } from "@/lib/image";

export type HeroToy = { id: string; slug: string; name: string; image: string };

/**
 * One line, one button, and a shape sorter of pictures: arch (your photo, public/banners/hero.jpg), circle, square and leaf (two of your
 * toys and the birthday finder). With fewer than two toy photos, the arch simply takes the whole width.
 */
export default function Hero({ toys = [] }: { toys?: HeroToy[] }) {
  const fit = "absolute inset-0 h-full w-full object-cover object-[58%_50%]";
  const [first, second] = toys;

  const toy = (t: HeroToy, shape: string) => (
    <Link href={`/products/${t.slug}`} aria-label={t.name} className={`group relative block aspect-square overflow-hidden ${shape}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={optimizeImage(t.image, 256)} srcSet={imageSrcSet(t.image, [256, 384])} sizes="(min-width: 1024px) 190px, 30vw" alt="" width={256} height={256} decoding="async"
        className="h-full w-full object-cover mix-blend-multiply transition-transform duration-500 motion-safe:group-hover:scale-105" />
    </Link>
  );

  return (
    <section aria-labelledby="hero-h" className="container-x grid items-center gap-9 pb-10 pt-8 sm:pt-12 lg:grid-cols-[1fr_1.15fr] lg:gap-14 lg:pb-14 lg:pt-8">
      <div>
        <h1 id="hero-h" className="display-xl">Little hands. <span className="block">Big discoveries.</span></h1>
        <p className="mt-4 max-w-[38ch] text-lg leading-7 text-ink-soft sm:mt-5 sm:text-xl sm:leading-8">Thoughtfully chosen educational toys that make learning fun and bring more hands-on play into childhood.</p>
        <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
          <Link href="/shop" className="btn btn-primary min-h-[54px] !px-5 text-base sm:!px-8">Shop all toys</Link>
          <a href="#shop-by-age" className="btn btn-outline min-h-[54px] !px-5 text-base sm:!px-8">Find toys by age</a>
        </div>
      </div>

      <div className={second ? "grid gap-3 sm:grid-cols-[2.55fr_1fr] sm:gap-5" : ""}>
        <div className="shape-arch relative aspect-[1/1.02] overflow-hidden bg-surface-alt sm:aspect-auto sm:min-h-[520px]">
          {HERO_PHOTO ? (
            <picture>
              {HERO_PHOTO_MOBILE && <source media="(max-width: 639px)" srcSet={imageSrcSet(HERO_PHOTO_MOBILE, [640, 828, 1080])} sizes="100vw" />}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={optimizeImage(HERO_PHOTO, 1200)} srcSet={imageSrcSet(HERO_PHOTO, [828, 1200, 1920])} sizes="(min-width: 1024px) 800px, 150vw"
                alt={HERO_ALT} width={1200} height={900} fetchPriority="high" decoding="async" className={fit} />
            </picture>
          ) : <ToyArt className={fit} />}
        </div>
        {second && (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-1 sm:content-between sm:gap-5">
            {toy(first, "shape-circle bg-butter")}
            <a href="#birthday" className="shape-square flex aspect-square flex-col justify-between bg-primary p-3.5 text-on-primary transition-colors hover:bg-primary-dark sm:p-4">
              <Cake className="h-7 w-7 text-sun sm:h-8 sm:w-8" strokeWidth={1.75} aria-hidden="true" />
              <span className="font-heading text-[1.05rem] font-semibold leading-[1.15] sm:text-xl">Find by birthday</span>
            </a>
            {toy(second, "shape-leaf bg-mint")}
          </div>
        )}
      </div>
    </section>
  );
}
