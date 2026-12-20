import Link from "next/link";

/** Plain-link pagination (crawlable, works without JS). `hrefFor(page)` builds the URL and keeps filters. */
export default function Pagination({ page, pages, hrefFor }: { page: number; pages: number; hrefFor: (p: number) => string }) {
  if (pages <= 1) return null;
  const nums = new Set([1, 2, page - 1, page, page + 1, pages - 1, pages].filter((n) => n >= 1 && n <= pages));
  const sorted = [...nums].sort((a, b) => a - b);
  const cell = "grid h-11 min-w-11 place-items-center rounded-full px-3 text-[15px] font-semibold transition-colors";
  return (
    <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && <Link href={hrefFor(page - 1)} rel="prev" className={`${cell} border border-line bg-surface hover:border-primary`}>Previous</Link>}
      {sorted.map((n, i) => (
        <span key={n} className="flex items-center gap-2">
          {i > 0 && n - sorted[i - 1] > 1 && <span aria-hidden className="text-muted">…</span>}
          {n === page ? <span aria-current="page" className={`${cell} bg-primary text-on-primary`}>{n}</span> : <Link href={hrefFor(n)} aria-label={`Page ${n}`} className={`${cell} border border-line bg-surface hover:border-primary`}>{n}</Link>}
        </span>
      ))}
      {page < pages && <Link href={hrefFor(page + 1)} rel="next" className={`${cell} border border-line bg-surface hover:border-primary`}>Next</Link>}
    </nav>
  );
}
