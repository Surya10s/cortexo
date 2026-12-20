import Link from "next/link";
import ProductCard from "./ProductCard";

type Card = React.ComponentProps<typeof ProductCard>["product"];

/** Titled row of product cards: swipeable on phones, a four-column grid on desktop. Renders nothing when there are no products. */
export default function ProductRail({ id, eyebrow, title, subtitle, products, href, hrefLabel = "View all", priorityFirst = false, spaced = true }: {
  id: string; eyebrow?: string; title: string; subtitle?: string; products: Card[]; href?: string; hrefLabel?: string; priorityFirst?: boolean;
  /** Adds the usual space above the section. Turn off when the rail sits inside a band that has its own padding. */
  spaced?: boolean;
}) {
  if (!products.length) return null;
  return (
    <section aria-labelledby={id} className={`container-x ${spaced ? "mt-20 sm:mt-24" : ""}`}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 id={id} className="section-title mt-1">{title}</h2>
          {subtitle && <p className="lede mt-3">{subtitle}</p>}
        </div>
        {href && <Link href={href} className="link-arrow shrink-0">{hrefLabel}</Link>}
      </div>
      <div className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0 lg:grid lg:snap-none lg:grid-cols-4 lg:gap-x-4 lg:gap-y-8 lg:overflow-visible">
        {products.slice(0, 8).map((p, i) => (
          <div key={p.id} className="w-[62%] shrink-0 snap-start sm:w-[34%] lg:w-auto">
            <ProductCard product={p} priority={priorityFirst && i < 2} />
          </div>
        ))}
      </div>
    </section>
  );
}
