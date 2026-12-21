import Link from "next/link";
import { optimizeImage } from "@/lib/image";
import type { HeroPhoto } from "@/lib/banners";

/**
 * Pink hero band: the headline and two buttons, and a collage of rounded photos (one large, two small).
 * `photos` are your own photos first (lib/banners.ts), topped up with product photos so no frame is ever empty.
 */
export default function Hero({ photos }: { photos: HeroPhoto[] }) {
  const [a, b, c] = photos;
  const img = (p: HeroPhoto | undefined, w: number, first = false) =>
    p ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={optimizeImage(p.src, w)} alt={p.alt} width={w} height={w} decoding="async"
        loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} className="h-full w-full object-cover" />
    ) : null;

  return (
    <section aria-labelledby="hero-h" className="overflow-hidden bg-accent">
      <div className="container-x grid items-center gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pb-24 lg:pt-20">
        <div className="text-center lg:text-left">
          <h1 id="hero-h" className="display-xl mx-auto max-w-[12ch] lg:mx-0">Little Hands. Big Discoveries.</h1>
          <p className="mx-auto mt-6 max-w-[40ch] text-lg leading-8 text-ink-soft sm:text-xl lg:mx-0">
            Thoughtfully chosen toys that make growing, learning and playing more meaningful.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link href="/shop" className="btn btn-primary min-h-[54px] px-9 text-base">Explore toys</Link>
            <Link href="/info#about" className="btn btn-outline min-h-[54px] px-9 text-base">Our story</Link>
          </div>
        </div>

        {/* Collage: one large rounded photo, two small ones, and a few soft shapes */}
        <div className="relative mx-auto aspect-[1/0.92] w-full max-w-[560px] lg:max-w-none" aria-hidden={!a}>
          <span className="absolute left-0 top-[6%] h-[20%] w-[20%] rounded-full bg-secondary" aria-hidden="true" />
          <span className="absolute bottom-[3%] right-[30%] h-[16%] w-[16%] rounded-[1.25rem] bg-mint" aria-hidden="true" />
          <div className="absolute left-[6%] top-0 h-[78%] w-[66%] overflow-hidden rounded-[2.25rem] bg-surface shadow-[0_24px_50px_-30px_rgba(112,0,42,.45)]">{img(a, 900, true)}</div>
          <div className="absolute right-0 top-[10%] aspect-square w-[36%] overflow-hidden rounded-full border-[6px] border-accent bg-surface">{img(b, 500)}</div>
          <div className="absolute bottom-0 right-[4%] aspect-square w-[40%] overflow-hidden rounded-[2rem] border-[6px] border-accent bg-surface">{img(c, 500)}</div>
        </div>
      </div>
    </section>
  );
}
