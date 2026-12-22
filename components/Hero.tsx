import Link from "next/link";
import ToyArt from "./ToyArt";
import OwnerNote from "./OwnerNote";
import { HERO_ALT, HERO_PHOTO, HERO_PHOTO_MOBILE } from "@/lib/banners";
import { imageSrcSet, optimizeImage } from "@/lib/image";

/** One big picture, one line, one button. The picture is public/banners/hero.jpg once it exists (lib/banners.ts). */
export default function Hero() {
  const fit = "absolute inset-0 h-full w-full object-cover";
  return (
    <section aria-labelledby="hero-h" className="container-x pt-3 sm:pt-5">
      <div className="grid overflow-hidden rounded-[1.75rem] bg-surface-alt sm:rounded-[2.25rem] lg:min-h-[540px] lg:grid-cols-[1fr_1.2fr]">
        <div className="relative aspect-[5/4] sm:aspect-[16/10] lg:order-2 lg:aspect-auto">
      
            <picture>
              {HERO_PHOTO_MOBILE && <source media="(max-width: 639px)" srcSet={imageSrcSet(HERO_PHOTO_MOBILE, [640, 828, 1080])} sizes="100vw" />}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={optimizeImage('./banners/hero.jpg', 1200)} 
                alt={HERO_ALT} width={1200} height={900} fetchPriority="high" decoding="async" className={fit} />
            </picture>
          {/* ) : <ToyArt className={fit} /> */}
        </div>
        <div className="flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12 lg:px-10 xl:px-14">
          <h1 id="hero-h" className="display-xl lg:!text-[3.1rem] xl:!text-[3.4rem]">Little hands. <span className="block">Big discoveries.</span></h1>
          <p className="mt-4 max-w-[32ch] text-lg leading-7 text-ink-soft sm:text-xl sm:leading-8">Thoughtfully chosen toys for growing minds.</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/shop" className="btn btn-primary min-h-[54px] px-9 text-base">Shop all toys</Link>
            <a href="#shop-by-age" className="link-arrow min-h-[44px]">Find by age</a>
          </div>
          {/* {!HERO_PHOTO && <OwnerNote className="mt-6">homepage photo. Save it as public/banners/hero.jpg (2400 × 1800 px).</OwnerNote>} */}
        </div>
      </div>
    </section>
  );
}
