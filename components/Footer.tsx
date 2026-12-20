import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/constants";
import { AGE_GROUPS } from "@/lib/taxonomy";
import { brand } from "@/theme/theme.config";
import { getArticles, getCategories, getCollections, getTaxonomyCounts } from "@/lib/data";
import { BrandLogo } from "./BrandLogo";

const ring = "focus:outline-none focus-visible:ring-2 focus-visible:ring-sun focus-visible:ring-offset-2 focus-visible:ring-offset-primary";
const linkCls = `inline-flex min-h-[36px] items-center rounded text-[15px] text-on-primary/80 transition-colors hover:text-on-primary ${ring}`;

export default async function Footer() {
  const [categories, counts, articles, collections] = await Promise.all([getCategories(), getTaxonomyCounts(), getArticles(), getCollections()]);
  const ages = AGE_GROUPS.filter((a) => (counts.ages[a.slug] ?? 0) > 0);
  const year = new Date().getFullYear();

  const col = (title: string, links: { label: string; href: string }[]) => (
    <div>
      <h2 className="mb-3 font-heading text-base font-bold text-on-primary">{title}</h2>
      <ul>{links.map((l) => <li key={l.href + l.label}><Link href={l.href} className={linkCls}>{l.label}</Link></li>)}</ul>
    </div>
  );

  return (
    <footer className="mt-24 bg-primary font-body text-on-primary">
      <div className="container-x">
        {/* Brand + help */}
        <div className="grid gap-10 py-14 lg:grid-cols-[1.1fr_2fr] lg:gap-16 lg:py-20">
          <div className="max-w-sm">
            <Link href="/" className={`inline-block rounded-lg ${ring}`} aria-label={`${brand.name} home`}>
              <BrandLogo tone="dark" className="h-12 w-auto" />
            </Link>
            <p className="mt-5 text-[15px] leading-7 text-on-primary/80">
              Educational toys chosen one by one for how children learn: by age, by skill and by the kind of play that keeps screens switched off.
            </p>
            <p className="mt-6 text-sm text-on-primary/80">Questions about a toy or an order?</p>
            <a href={`mailto:${SUPPORT_EMAIL}`} className={`mt-2 inline-flex min-h-[44px] items-center rounded-full bg-sun px-5 text-sm font-semibold text-ink transition hover:brightness-95 ${ring}`}>
              {SUPPORT_EMAIL}
            </a>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            {col("Shop", [
              { label: "All toys", href: "/shop" },
              { label: "Bestsellers", href: "/shop?sort=bestselling" },
              { label: "New arrivals", href: "/shop?sort=new" },
              ...(collections.length ? [{ label: "Collections", href: "/collections" }] : []),
              ...categories.slice(0, 4).map((c) => ({ label: c.name, href: `/category/${c.slug}` })),
            ])}
            {ages.length > 0 && col("Shop by age", ages.map((a) => ({ label: a.label, href: `/age/${a.slug}` })))}
            {col("Help", [
              { label: "Track your order", href: "/track" },
              { label: "Shipping & returns", href: "/info#shipping" },
              { label: "Contact us", href: "/info#contact" },
              { label: "Wishlist", href: "/wishlist" },
            ])}
            {col("About", [
              { label: "Our story", href: "/info#about" },
              ...(articles.length ? [{ label: "Learning hub", href: "/learn" }] : []),
              { label: "Privacy policy", href: "/info#privacy" },
              { label: "Terms & conditions", href: "/info#terms" },
            ])}
          </nav>
        </div>

        <div className="flex flex-col gap-3 border-t border-on-primary/15 py-6 text-[13px] text-on-primary/70 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} {brand.name}. All rights reserved.</p>
          <p>Secure payments by Razorpay: UPI, cards and net banking</p>
        </div>
      </div>
    </footer>
  );
}
