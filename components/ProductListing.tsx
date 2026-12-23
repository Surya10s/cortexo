import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ProductCard from "./ProductCard";
import SortSelect from "./SortSelect";
import Pagination from "./Pagination";
import { getListing, getCategories } from "@/lib/data";
import { PAGE_SIZE } from "@/lib/constants";
import { AGE_GROUPS, ageGroupBySlug, skillBySlug } from "@/lib/taxonomy";
import { parseListingParams, toQuery, type RawParams } from "@/lib/listingParams";
import type { ListingFilters } from "@/lib/search";

type Fixed = { category?: string; age?: string; skill?: string };


/**
 * One listing for /shop and every hub page. `fixed` is the filter the route itself represents (e.g. /age/2-4-years),
 * which is not shown in the filter UI. Everything else comes from validated query-string params.
 */
export default async function ProductListing({ basePath, fixed = {}, sp, emptyHint }: { basePath: string; fixed?: Fixed; sp: RawParams; emptyHint?: string }) {
  const categories = await getCategories();
  const parsed = parseListingParams(sp, new Set(categories.map((c) => c.slug)));
  const filters: ListingFilters = {
    ...parsed,
    category: fixed.category ?? parsed.category,
    age: fixed.age ?? parsed.age,
    skills: fixed.skill ? [fixed.skill] : parsed.skills,
  };
  const { products, total } = await getListing(filters);
  if (filters.page > 1 && products.length === 0) notFound(); // a page past the end is not a real page
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  // The user-controlled part (without what the route fixes) is what goes into links.
  const user: ListingFilters = { ...parsed, category: fixed.category ? undefined : parsed.category, age: fixed.age ? undefined : parsed.age, skills: fixed.skill ? [] : parsed.skills };
  // The GET filter form sends empty fields (?category=&min=…). Redirect to the clean URL so links, history and analytics stay tidy.
  if (Object.values(sp).some((v) => (Array.isArray(v) ? v.every((x) => x === "") : v === ""))) redirect(`${basePath}${toQuery(user, { page: parsed.page })}`);
  const hrefFor = (n: number) => `${basePath}${toQuery(user, { page: n })}`;

  const chips: { text: string; href: string }[] = [];
  const without = (omit: { key: string; value?: string }) => `${basePath}${toQuery({ ...user, page: 1 }, {}, omit)}`;
  if (user.q) chips.push({ text: `“${user.q}”`, href: without({ key: "q" }) });
  if (user.category) chips.push({ text: categories.find((c) => c.slug === user.category)?.name ?? user.category, href: without({ key: "category" }) });
  if (user.age) chips.push({ text: `Ages ${ageGroupBySlug(user.age)?.label}`, href: without({ key: "age" }) });
  user.skills?.forEach((s) => chips.push({ text: skillBySlug(s)?.label ?? s, href: without({ key: "skill", value: s }) }));
  if (user.min !== undefined || user.max !== undefined) chips.push({ text: `₹${(user.min ?? 0) / 100}–${user.max !== undefined ? `₹${user.max / 100}` : "any"}`, href: without({ key: "price" }) });
  if (user.inStock) chips.push({ text: "In stock", href: without({ key: "inStock" }) });
  if (user.minRating) chips.push({ text: `${user.minRating}★ & up`, href: without({ key: "rating" }) });
  const clearHref = basePath + (user.q ? `?q=${encodeURIComponent(user.q)}` : "");

  // Simple shortcuts instead of a filter panel: with a small range, age is the only grouping parents need.
  const currentAge = fixed.age ?? user.age;
  const pill = "inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full px-5 text-[15px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";
  const pillOn = "border border-primary bg-primary text-on-primary";
  const pillOff = "border border-line bg-surface text-ink hover:border-primary";

  return (
    <div>
      <nav aria-label="Shop by age" className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex gap-2 pb-1">
          <li><Link href="/shop" className={`${pill} ${!currentAge && basePath === "/shop" ? pillOn : pillOff}`} aria-current={!currentAge && basePath === "/shop" ? "page" : undefined}>All toys</Link></li>
          {AGE_GROUPS.map((a) => (
            <li key={a.slug}>
              <Link href={`/age/${a.slug}`} className={`${pill} ${currentAge === a.slug ? pillOn : pillOff}`} aria-current={currentAge === a.slug ? "page" : undefined}>{a.short} years</Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        <p className="text-[15px] text-ink-soft" aria-live="polite"><b className="font-semibold text-ink">{total}</b> {user.q ? "" : "thoughtfully picked "}{total === 1 ? "toy" : "toys"}{user.q ? <> for “{user.q}”</> : null}</p>
        <SortSelect value={user.sort} />
      </div>
      {chips.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Active filters">
          {chips.map((c) => <li key={c.text}><Link href={c.href} className="chip" aria-label={`Remove filter ${c.text}`}>{c.text} <span aria-hidden>✕</span></Link></li>)}
          <li><Link href={clearHref} className="inline-flex min-h-[34px] items-center px-2 text-sm font-semibold text-primary underline underline-offset-4">Clear all</Link></li>
        </ul>
      )}

      {products.length === 0 ? (
        <div className="mt-8 rounded-[2rem] bg-accent px-6 py-16 text-center">
          <h2 className="font-heading text-2xl font-bold">No toys here yet</h2>
          <p className="mx-auto mt-3 max-w-md text-ink-soft">{emptyHint ?? "Try another age, or browse the whole collection."}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {chips.length > 0 && <Link href={clearHref} className="btn btn-primary">Clear filters</Link>}
            <Link href="/shop" className="btn btn-outline">Browse all toys</Link>
          </div>
        </div>
      ) : (
        <><h2 className="sr-only">Products</h2><div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-6 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 2} />)}
        </div></>
      )}
      <Pagination page={Math.min(filters.page, pages)} pages={pages} hrefFor={hrefFor} />
    </div>
  );
}
