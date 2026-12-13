import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ProductCard from "./ProductCard";
import FilterShell from "./FilterShell";
import SortSelect from "./SortSelect";
import Pagination from "./Pagination";
import { getListing, getCategories } from "@/lib/data";
import { PAGE_SIZE } from "@/lib/constants";
import { AGE_GROUPS, SKILLS, ageGroupBySlug, skillBySlug } from "@/lib/taxonomy";
import { parseListingParams, toQuery, type RawParams } from "@/lib/listingParams";
import type { ListingFilters } from "@/lib/search";

type Fixed = { category?: string; age?: string; skill?: string };

const label = "mb-2.5 block text-sm font-medium text-ink";
const opt = "flex min-h-10 cursor-pointer items-center gap-2.5 text-sm text-ink-soft";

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

  return (
    <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
      <FilterShell activeCount={chips.filter((c) => !c.text.startsWith("“")).length}>
        <form action={basePath} method="get" className="space-y-7">
          {user.q && <input type="hidden" name="q" value={user.q} />}
          {user.sort !== "popular" && <input type="hidden" name="sort" value={user.sort} />}
          {!fixed.category && categories.length > 0 && (
            <fieldset><legend className={label}>Category</legend>
              <label className={opt}><input type="radio" name="category" value="" defaultChecked={!user.category} className="h-4 w-4 accent-primary" />All categories</label>
              {categories.map((c) => <label key={c.slug} className={opt}><input type="radio" name="category" value={c.slug} defaultChecked={user.category === c.slug} className="h-4 w-4 accent-primary" />{c.name}</label>)}
            </fieldset>
          )}
          {!fixed.age && (
            <fieldset><legend className={label}>Age</legend>
              <label className={opt}><input type="radio" name="age" value="" defaultChecked={!user.age} className="h-4 w-4 accent-primary" />Any age</label>
              {AGE_GROUPS.map((a) => <label key={a.slug} className={opt}><input type="radio" name="age" value={a.slug} defaultChecked={user.age === a.slug} className="h-4 w-4 accent-primary" />{a.label}</label>)}
            </fieldset>
          )}
          {!fixed.skill && (
            <fieldset><legend className={label}>Skill</legend>
              {SKILLS.map((s) => <label key={s.slug} className={opt}><input type="checkbox" name="skill" value={s.slug} defaultChecked={user.skills?.includes(s.slug)} className="h-4 w-4 rounded accent-primary" />{s.label}</label>)}
            </fieldset>
          )}
          {/* <fieldset><legend className={label}>Price (₹)</legend>
            <div className="flex items-center gap-2">
              <input name="min" type="number" inputMode="numeric" min={0} placeholder="Min" defaultValue={user.min !== undefined ? user.min / 100 : ""} aria-label="Minimum price" className="input !h-11 !rounded-full" />
              <span className="text-muted">–</span>
              <input name="max" type="number" inputMode="numeric" min={0} placeholder="Max" defaultValue={user.max !== undefined ? user.max / 100 : ""} aria-label="Maximum price" className="input !h-11 !rounded-full" />
            </div>
          </fieldset> */}
          {/* <fieldset><legend className={label}>Rating</legend>
            <label className={opt}><input type="radio" name="rating" value="" defaultChecked={!user.minRating} className="h-4 w-4 accent-primary" />Any</label>
            <label className={opt}><input type="radio" name="rating" value="4" defaultChecked={user.minRating === 4} className="h-4 w-4 accent-primary" />4★ &amp; up</label>
            <label className={opt}><input type="radio" name="rating" value="3" defaultChecked={user.minRating === 3} className="h-4 w-4 accent-primary" />3★ &amp; up</label>
          </fieldset> */}
          {/* <label className={opt}><input type="checkbox" name="inStock" value="1" defaultChecked={user.inStock} className="h-4 w-4 rounded accent-primary" />In stock only</label> */}
          <div className="flex gap-2">
            <button type="submit" className="btn btn-primary flex-1">Apply filters</button>
            {chips.length > 0 && <Link href={clearHref} className="btn btn-secondary">Clear all</Link>}
          </div>
        </form>
      </FilterShell>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-soft" aria-live="polite"><b className="text-ink">{total}</b> {total === 1 ? "toy" : "toys"}{user.q ? <> for “{user.q}”</> : null}</p>
          <SortSelect value={user.sort} />
        </div>
        {chips.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Active filters">
            {chips.map((c) => <li key={c.text}><Link href={c.href} className="chip" aria-label={`Remove filter ${c.text}`}>{c.text} <span aria-hidden>✕</span></Link></li>)}
            <li><Link href={clearHref} className="px-2 py-1.5 text-xs font-medium text-primary underline underline-offset-4">Clear all</Link></li>
          </ul>
        )}

        {products.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-surface-alt px-6 py-16 text-center">
            <h2 className="font-heading text-2xl font-semibold tracking-[-0.015em]">No toys match just yet</h2>
            <p className="mx-auto mt-3 max-w-md text-muted">{emptyHint ?? "Try removing a filter or searching for something broader, like a skill (“problem solving”) or an age (“3 years”)."}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {chips.length > 0 && <Link href={clearHref} className="btn btn-primary">Clear all filters</Link>}
              <Link href="/shop" className="btn btn-secondary">Browse all toys</Link>
            </div>
          </div>
        ) : (
          <><h2 className="sr-only">Products</h2><div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 md:grid-cols-3">
            
            {products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 2 && filters.page === 1} />)}
          </div></>
        )}
        <Pagination page={Math.min(filters.page, pages)} pages={pages} hrefFor={hrefFor} />
      </div>
    </div>
  );
}
