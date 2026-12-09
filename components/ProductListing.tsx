
import Link from "next/link";
import { PAGE_SIZE, SORTS, type SortKey } from "@/lib/constants";
import { getCategories, getListing } from "@/lib/data";
import ProductCard from "./ProductCard";

export type ListingParams = {
  q?: string;
  category?: string;
  sort?: string;
  page?: string;
  inStock?: string;
  min?: string;
  max?: string;
};

// Prices come in as rupees from the URL; the database stores paise.
const toPaise = (v?: string) => {
  const n = Number(v);
  return v && Number.isFinite(n) && n > 0 ? Math.round(n * 100) : undefined;
};

export default async function ProductListing({
  sp,
  categorySlug,
  basePath,
  title,
  description,
}: {
  sp: ListingParams;
  categorySlug?: string;
  basePath: string;
  title?: string;
  description?: string | null;
}) {
  const q = (sp.q ?? "").trim().slice(0, 80);
  const slug = categorySlug ?? (sp.category || undefined);
  const sort =
    (Object.keys(SORTS) as SortKey[]).find((k) => k === sp.sort) ?? "new";
  const page = Math.max(
    1,
    Math.min(500, parseInt(sp.page ?? "1", 10) || 1)
  );

  const [{ products, total }, categories] = await Promise.all([
    getListing({
      q,
      slug,
      sort,
      page,
      inStock: sp.inStock === "1",
      min: toPaise(sp.min),
      max: toPaise(sp.max),
    }),
    getCategories(),
  ]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const href = (p: number) => {
    const u = new URLSearchParams();

    if (q) u.set("q", q);
    if (!categorySlug && slug) u.set("category", slug);
    if (sort !== "new") u.set("sort", sort);
    if (sp.inStock === "1") u.set("inStock", "1");
    if (sp.min) u.set("min", sp.min);
    if (sp.max) u.set("max", sp.max);
    if (p > 1) u.set("page", String(p));

    const s = u.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  return (
    <section className="pl">
      <style>{`
        .pl {
          --bg: rgb(var(--color-surface));
          --ink: rgb(var(--color-ink));
          --muted: rgb(var(--color-muted));
          --line: rgb(var(--color-line));
          --accent: rgb(var(--color-primary));
          --accent-dark: rgb(var(--color-primary-dark));
          --accent-soft: rgb(var(--color-primary-soft));

          position: relative;
          isolation: isolate;
          color: var(--ink);
          background: var(--bg);
          padding: clamp(28px, 5vw, 64px) 0 80px;
          font-family: var(--font-body), sans-serif;
        }

        .pl * {
          box-sizing: border-box;
        }

        .pl :focus-visible {
          outline: 2px solid var(--accent);
          outline-offset: 4px;
        }

        /* Header */

        .pl-head {
          margin-bottom: 38px;
        }

        .pl-eyebrow {
          display: block;
          margin-bottom: 13px;
          color: var(--accent);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .16em;
          text-transform: uppercase;
        }

        .pl-title {
          margin: 0;
          font-family: var(--font-heading), sans-serif;
          font-size: clamp(32px, 5vw, 54px);
          font-weight: 700;
          line-height: 1.12;
          letter-spacing: -.045em;
          color: var(--ink);
        }

        .pl-desc {
          max-width: 570px;
          margin: 13px 0 0;
          color: var(--muted);
          font-size: 15px;
          line-height: 1.8;
        }

        /* Categories */

        .pl-cats-wrap {
          border-top: 1px solid var(--line);
          border-bottom: 1px solid var(--line);
          padding: 15px 0;
        }

        .pl-cats {
          display: flex;
          align-items: center;
          gap: 9px;
          overflow-x: auto;
          scrollbar-width: none;
        }

        .pl-cats::-webkit-scrollbar {
          display: none;
        }

        .pl-pill {
          flex: none;
          white-space: nowrap;
          padding: 9px 17px;
          border: 1px solid transparent;
          border-radius: 30px;
          text-decoration: none;
          color: rgb(var(--color-ink-soft));
          font-size: 13px;
          font-weight: 500;
          transition: all .2s ease;
        }

        .pl-pill:hover {
          background: var(--accent-soft);
          color: var(--accent);
        }

        .pl-pill[aria-current="page"] {
          color: rgb(var(--color-on-primary));
          background: var(--accent);
          border-color: var(--accent);
        }

        .pl-pill[aria-current="page"]:hover {
          background: var(--accent-dark);
          border-color: var(--accent-dark);
          color: rgb(var(--color-on-primary));
        }

        /* Results */

        .pl-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin: 25px 0 22px;
        }

        .pl-count {
          margin: 0;
          color: var(--muted);
          font-size: 13px;
        }

        .pl-count strong {
          color: var(--ink);
          font-weight: 600;
        }

        /* Product grid */

        .pl-products {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 28px 14px;
        }

        @media (min-width: 600px) {
          .pl-products {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 32px 20px;
          }
        }

        @media (min-width: 1024px) {
          .pl-products {
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 40px 24px;
          }
        }

        /* Empty state */

        .pl-empty {
          padding: clamp(55px, 9vw, 100px) 20px;
          text-align: center;
          border: 1px solid var(--line);
          border-radius: 8px;
          background: var(--accent-soft);
        }

        .pl-empty-icon {
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          margin: 0 auto 20px;
          border-radius: 50%;
          background: var(--accent-soft);
          color: var(--accent);
          font-size: 22px;
        }

        .pl-empty h2 {
          margin: 0 0 10px;
          font-family: var(--font-heading), sans-serif;
          font-size: 25px;
          font-weight: 700;
          color: var(--ink);
        }

        .pl-empty p {
          margin: 0 0 25px;
          color: var(--muted);
          font-size: 14px;
        }

        .pl-cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 13px 25px;
          border-radius: 3px;
          background: var(--accent);
          color: rgb(var(--color-on-primary));
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          transition: background .2s;
        }

        .pl-cta:hover {
          background: var(--accent-dark);
        }

        /* Pagination */

        .pl-pager {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-top: 55px;
          padding-top: 22px;
          border-top: 1px solid var(--line);
        }

        .pl-pager-mid {
          color: var(--muted);
          font-size: 13px;
        }

        .pl-step {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 105px;
          padding: 11px 18px;
          border: 1px solid rgb(var(--color-line-strong));
          border-radius: 3px;
          color: rgb(var(--color-ink-soft));
          background: var(--bg);
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          transition: all .2s;
        }

        a.pl-step:hover {
          color: rgb(var(--color-on-primary));
          background: var(--accent);
          border-color: var(--accent);
        }

        .pl-step.off {
          color: rgb(var(--color-subtle));
          cursor: not-allowed;
          background: rgb(var(--color-surface-alt));
        }

        @media (max-width: 480px) {
          .pl {
            padding-top: 25px;
          }

          .pl-head {
            margin-bottom: 25px;
          }

          .pl-toolbar {
            margin: 20px 0;
          }

          .pl-step {
            min-width: 82px;
            padding: 10px 12px;
          }

          .pl-pager-mid {
            font-size: 12px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .pl * {
            transition: none !important;
          }
        }
      `}</style>

      {title && (
        <header className="pl-head">
          <span className="pl-eyebrow">Curated collection</span>
          <h1 className="pl-title">{title}</h1>
          {description && <p className="pl-desc">{description}</p>}
        </header>
      )}

      <div className="pl-cats-wrap">
        <nav aria-label="Categories" className="pl-cats">
          <Link
            href="/"
            className="pl-pill"
            aria-current={!slug ? "page" : undefined}
          >
            All products
          </Link>

          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/category/${c.slug}`}
              className="pl-pill"
              aria-current={slug === c.slug ? "page" : undefined}
            >
              {c.name}
            </Link>
          ))}
        </nav>
      </div>

      <div className="pl-toolbar">
        <p className="pl-count" role="status">
          Showing <strong>{products.length}</strong> of{" "}
          <strong>{total}</strong> products
          {q ? ` for "${q}"` : ""}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="pl-empty">
          <div className="pl-empty-icon" aria-hidden="true">
            ♡
          </div>
          <h2>No products found</h2>
          <p>
            We couldn't find anything matching your search.
            Try exploring our other collections.
          </p>
          <Link href="/shop" className="pl-cta">
            Explore all products
          </Link>
        </div>
      ) : (
        <div className="pl-products">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="pl-pager">
          {page > 1 ? (
            <Link href={href(page - 1)} className="pl-step" rel="prev">
              ← Previous
            </Link>
          ) : (
            <span className="pl-step off" aria-disabled="true">
              ← Previous
            </span>
          )}

          <span className="pl-pager-mid">
            {page} / {pages}
          </span>

          {page < pages ? (
            <Link href={href(page + 1)} className="pl-step" rel="next">
              Next →
            </Link>
          ) : (
            <span className="pl-step off" aria-disabled="true">
              Next →
            </span>
          )}
        </nav>
      )}
    </section>
  );
}
