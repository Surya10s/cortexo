import Link from "next/link";
import Price from "./Price";
import { GIFT_COLLECTION } from "@/lib/banners";
import { ageLook } from "@/lib/brandVisuals";
import type { CardProduct } from "@/lib/data";
import { imageSrcSet, optimizeImage } from "@/lib/image";
import { AGE_GROUPS, ageLabel, matchesAgeGroup } from "@/lib/taxonomy";

/** Homepage: the gift bundles, one card per age. Shown only while the collection is active and has a bundle on sale. */
export default function GiftBundles({ bundles }: { bundles: CardProduct[] }) {
  if (bundles.length === 0) return null;
  return (
    <section id="gift-bundles" aria-labelledby="gift-h" className="container-x scroll-mt-24 pt-12 sm:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 id="gift-h" className="section-title">Gift bundles, chosen by age</h2>
          <p className="mt-2 max-w-[56ch] text-base leading-7 text-ink-soft">Pick their age and the gift is ready: toys that play well together, for less than buying them one by one. Your message goes in on a card, free.</p>
        </div>
        <Link href={`/collections/${GIFT_COLLECTION}`} className="link-arrow min-h-[44px]">See all gift bundles</Link>
      </div>
      <ul className="no-scrollbar -mx-4 mt-5 flex snap-x gap-3 overflow-x-auto scroll-pl-4 px-4 py-1 sm:mt-7 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
        {bundles.slice(0, 3).map((p) => {
          const group = AGE_GROUPS.find((g) => matchesAgeGroup(p.ageMinMonths, p.ageMaxMonths, g));
          const [title, detail] = p.name.split(/:\s*/, 2);
          const age = ageLabel(p.ageMinMonths, p.ageMaxMonths);
          return (
            <li key={p.id} className="w-[80vw] max-w-[340px] shrink-0 snap-start md:w-auto md:max-w-none">
              <Link href={`/products/${p.slug}`} className={`group flex h-full flex-col overflow-hidden rounded-3xl transition-transform duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-safe:hover:-translate-y-1 ${ageLook(group?.slug ?? "").tile}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={optimizeImage(p.image, 640)} srcSet={imageSrcSet(p.image, [384, 640, 828])} sizes="(min-width: 768px) 32vw, 80vw" alt={p.imageAlt || p.name} width={640} height={640} loading="lazy" decoding="async"
                  className={`aspect-square w-full object-cover ${p.stock <= 0 ? "opacity-50 grayscale" : ""}`} />
                <span className="flex flex-1 flex-col p-5 lg:p-6">
                  {age && <span className="text-sm font-semibold text-ink-soft">Ages {age}</span>}
                  <span className="mt-1 font-heading text-xl font-semibold leading-tight text-ink lg:text-2xl">{title}</span>
                  {detail && <span className="mt-1 text-[15px] text-ink-soft">{detail.replace(/\s*\(.*\)$/, "")}</span>}
                  <span className="mt-auto flex items-center justify-between gap-3 pt-5">
                    <span className="text-xl text-ink">{p.stock > 0 ? <Price price={p.price} mrp={p.mrp} showOff={false} /> : <span className="text-base font-semibold">Sold out</span>}</span>
                    <span className="inline-flex min-h-[44px] items-center rounded-full bg-primary px-5 text-[15px] font-semibold text-on-primary transition-colors group-hover:bg-primary-dark">See the toys</span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
