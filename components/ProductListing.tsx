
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
  const sort = (Object.keys(SORTS) as SortKey[]).find((k) => k === sp.sort) ?? "new";
  const page = Math.max(1, Math.min(500, parseInt(sp.page ?? "1", 10) || 1));

  // Cached for browsing; search and price filters are always fresh (see lib/data.ts).
  const [{ products, total }, categories] = await Promise.all([
    getListing({ q, slug, sort, page, inStock: sp.inStock === "1", min: toPaise(sp.min), max: toPaise(sp.max) }),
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
          --bg: #ffffff;
          --ink: #242424;
          --muted: #858585;
          --line: #eeeeeb;
          --accent: #a58a68;

          position: relative;
          isolation: isolate;
          color: var(--ink);
          background: var(--bg);
          padding: clamp(28px, 5vw, 64px) 0 80px;
          font-family: var(--font-dm), sans-serif;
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
          font-family: var(--font-syne), sans-serif;
          font-size: clamp(32px, 5vw, 54px);
          font-weight: 700;
          line-height: 1.12;
          letter-spacing: -.045em;
          color: #242424;
        }

        .pl-desc {
          max-width: 570px;
          margin: 13px 0 0;
          color: #777;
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
          color: #686868;
          font-size: 13px;
          font-weight: 500;
          transition: all .2s ease;
        }

        .pl-pill:hover {
          background: #f6f5f2;
          color: #222;
        }

        .pl-pill[aria-current="page"] {
          color: #fff;
          background: #292929;
          border-color: #292929;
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
          color: #777;
          font-size: 13px;
        }

        .pl-count strong {
          color: #242424;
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
          background: #fafaf8;
        }

        .pl-empty-icon {
          width: 52px;
          height: 52px;
          display: grid;
          place-items: center;
          margin: 0 auto 20px;
          border-radius: 50%;
          background: #f0eee9;
          color: #777;
          font-size: 22px;
        }

        .pl-empty h2 {
          margin: 0 0 10px;
          font-family: var(--font-syne), sans-serif;
          font-size: 25px;
          font-weight: 700;
          color: #252525;
        }

        .pl-empty p {
          margin: 0 0 25px;
          color: #858585;
          font-size: 14px;
        }

        .pl-cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 13px 25px;
          border-radius: 3px;
          background: #292929;
          color: #fff;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          transition: background .2s;
        }

        .pl-cta:hover {
          background: #a58a68;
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
          color: #888;
          font-size: 13px;
        }

        .pl-step {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 105px;
          padding: 11px 18px;
          border: 1px solid #e8e8e5;
          border-radius: 3px;
          color: #333;
          background: #fff;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          transition: all .2s;
        }

        a.pl-step:hover {
          color: #fff;
          background: #292929;
          border-color: #292929;
        }

        .pl-step.off {
          color: #c5c5c5;
          cursor: not-allowed;
          background: #fafafa;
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
          {description && (
            <p className="pl-desc">{description}</p>
          )}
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
            <Link
              href={href(page - 1)}
              className="pl-step"
              rel="prev"
            >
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
            <Link
              href={href(page + 1)}
              className="pl-step"
              rel="next"
            >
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
