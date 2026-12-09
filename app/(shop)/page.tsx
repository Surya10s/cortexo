
import Link from "next/link";
import { getHomeData } from "@/lib/data";
import { FREE_SHIPPING_ABOVE_PAISE, formatINR } from "@/lib/constants";
import { HERO_BANNERS } from "@/lib/banners";
import HeroCarousel, { type HeroSlide } from "@/components/HeroCarousel";
import ProductCarousel from "@/components/ProductCarousel";
import ProductCard from "@/components/ProductCard";
import { optimizeImage } from "@/lib/image";

// Served from cache and refreshed at most every 60s,
// or immediately when the catalog changes.
export const revalidate = 60;

const display = "font-[family-name:var(--font-dm)] font-medium tracking-wide";

const grid = {
  backgroundImage:
    "linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px)",
  backgroundSize: "56px 56px",
};

const BENEFITS = [
  {
    title: "Free shipping",
    desc: `On orders above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}`,
    icon: (
      <>
        <path d="M3 7h11v9H3z" />
        <path d="M14 10h4l3 3v3h-7z" />
        <circle cx="7" cy="18" r="1.6" />
        <circle cx="17" cy="18" r="1.6" />
      </>
    ),
  },
  {
    title: "Secure checkout",
    desc: "Easy payments via UPI, cards & netbanking",
    icon: (
      <>
        <path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z" />
        <path d="M9 12l2 2 4-4" />
      </>
    ),
  },
  {
    title: "Thoughtful play",
    desc: "Toys chosen for meaningful learning",
    icon: (
      <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
    ),
  },
  {
    title: "Easy tracking",
    desc: "Follow your order anytime",
    icon: (
      <>
        <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
  },
];

function Heading({
  eyebrow,
  title,
  href,
  linkLabel = "View all",
}: {
  eyebrow: string;
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-stone-500">
          {eyebrow}
        </p>
        <h2
          id={id}
          className={`${display} mt-1.5 text-2xl font-extrabold tracking-tight text-stone-950 sm:text-3xl`}
        >
          {title}
        </h2>
      </div>

      {href && (
        <Link
          href={href}
          className="shrink-0 text-sm font-medium text-stone-700 underline underline-offset-4 hover:text-black"
        >
          {linkLabel} &rarr;
        </Link>
      )}
    </div>
  );
}

export default async function Home() {
  const { categories, featured, latest, topRated } = await getHomeData();

  // Hero slides: custom banners from lib/banners.ts,
  // otherwise featured + newest products.
  const pool = [...featured, ...latest]
    .filter((p, i, a) => a.findIndex((x) => x.id === p.id) === i)
    .slice(0, 4);

  const slides: HeroSlide[] = HERO_BANNERS.length
    ? HERO_BANNERS
    : pool.length
      ? pool.map((p) => ({
          id: p.id,
          eyebrow: p.isFeatured ? "Handpicked favourite" : "New discovery",
          title: p.name,
          text: p.shortDescription || p.description.slice(0, 140),
          price: formatINR(p.price),
          image: p.image,
          imageAlt: p.name,
          cta: { label: "Shop now", href: `/products/${p.slug}` },
          cta2: { label: "Explore all toys", href: "/shop" },
        }))
      : [
          {
            id: "welcome",
            eyebrow: "A world of playful learning",
            title: "Big learning begins with little moments.",
            text: "Discover educational toys that spark curiosity, inspire creativity and help little minds grow.",
            cta: { label: "Explore toys", href: "/shop" },
          },
        ];

  return (
    <div className="space-y-14 pb-10 sm:space-y-20">

      {/* Hero carousel */}
      {/* Uncomment to enable the hero carousel */}
      {/* <HeroCarousel slides={slides} /> */}

      {/* Categories */}
      {categories.length > 0 && (
        <section aria-labelledby="shop-by-category">
          <Heading
            eyebrow="Little minds, big possibilities"
            title="Explore by category"
            href="/shop"
          />

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {categories.map((c, idx) => (
              <Link
                key={c.id}
                href={`/category/${c.slug}`}
                className="group relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-2xl bg-stone-950 p-4 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 sm:p-5"
              >
                {c.image ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={optimizeImage(c.image, 700)}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover opacity-60 transition duration-700 group-hover:scale-105 group-hover:opacity-75"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  </>
                ) : (
                  <div
                    className="absolute inset-0"
                    style={grid}
                    aria-hidden="true"
                  />
                )}

                <div className="relative flex items-start justify-between">
                  <span className="text-xs text-white/50">
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 transition group-hover:bg-white group-hover:text-black"
                    aria-hidden="true"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M7 17L17 7M8 7h9v9" />
                    </svg>
                  </span>
                </div>

                <div className="relative">
                  <h3
                    className={`${display} text-lg font-bold tracking-tight sm:text-xl`}
                  >
                    {c.name}
                  </h3>

                  {c.description && (
                    <p className="mt-1 line-clamp-1 text-xs text-white/80">
                      {c.description}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Benefits */}
      <section
        aria-label="Why shop with us"
        className="grid grid-cols-2 gap-x-4 gap-y-6 border-y border-stone-200 py-6 lg:grid-cols-4"
      >
        {BENEFITS.map((b) => (
          <div key={b.title} className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black text-white">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {b.icon}
              </svg>
            </span>

            <div>
              <p className="text-sm font-semibold text-stone-900">
                {b.title}
              </p>
              <p className="mt-0.5 text-xs leading-5 text-stone-500">
                {b.desc}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Featured collection */}
      {featured.length > 0 && (
        <section aria-labelledby="featured-collection">
          <Heading
            eyebrow="Picked for little explorers"
            title="Play. Learn. Grow."
            href="/shop"
          />

          <ProductCarousel label="Play Learn Grow collection">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ProductCarousel>
        </section>
      )}

      {/* Promotional banner */}
      <section className="relative overflow-hidden rounded-2xl bg-black px-6 py-14 text-center text-white sm:py-20">
        <div className="absolute inset-0" style={grid} aria-hidden="true" />

        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60">
            Small toys. Big ideas.
          </p>

          <h2
            className={`${display} mx-auto mt-4 max-w-xl text-3xl font-extrabold tracking-tight sm:text-4xl`}
          >
            Let little minds discover big things.
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-white/65">
            Discover thoughtfully selected toys that inspire creativity,
            build essential skills and make every moment of play meaningful.
          </p>

          <Link
            href="/shop"
            className="mt-7 inline-block rounded-full border border-white bg-white px-8 py-3.5 text-sm font-semibold text-black transition hover:bg-transparent hover:text-white"
          >
            Explore toys
          </Link>
        </div>
      </section>

      {/* New arrivals */}
      <section aria-labelledby="new-arrivals">
        <Heading
          eyebrow="Fresh discoveries for curious minds"
          title="New & exciting toys"
          href="/shop"
        />

        {latest.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 py-16 text-center">
            <p className="font-medium text-stone-800">
              New discoveries are on their way!
            </p>

            <p className="mt-2 text-sm text-stone-500">
              Add exciting educational toys from your admin dashboard, or run{" "}
              <code>npx prisma db seed</code>.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {latest.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* Top rated products */}
      {topRated.length > 0 && (
        <section aria-labelledby="top-rated">
          <Heading
            eyebrow="Parent-approved favourites"
            title="Little favourites"
            href="/shop?sort=rating"
          />

          <ProductCarousel label="Parent-approved favourites">
            {topRated.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </ProductCarousel>
        </section>
      )}

    </div>
  );
}
