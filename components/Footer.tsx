import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/constants";
import { AGE_GROUPS } from "@/lib/taxonomy";
import { brand } from "@/theme/theme.config";
import { getArticles, getCategories, getTaxonomyCounts } from "@/lib/data";

const ring = "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";
const linkCls = `inline-block rounded py-1.5 text-sm text-ink-soft transition-colors hover:text-ink ${ring}`;

export default async function Footer() {
  const [categories, counts, articles] = await Promise.all([getCategories(), getTaxonomyCounts(), getArticles()]);
  const ages = AGE_GROUPS.filter((a) => (counts.ages[a.slug] ?? 0) > 0);
  const year = new Date().getFullYear();

  const col = (title: string, links: { label: string; href: string }[]) => (
    <div>
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{title}</h2>
      <ul>{links.map((l) => <li key={l.href + l.label}><Link href={l.href} className={linkCls}>{l.label}</Link></li>)}</ul>
    </div>
  );

  return (
    <footer className="mt-24 border-t border-ink/[0.08] font-body text-ink">
      <div className="container-x">
        {/* Top: brand + help */}
        <div className="flex flex-col gap-8 py-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-md">
            <Link href="/" className={`inline-flex items-baseline rounded font-heading text-3xl font-bold tracking-[-0.035em] text-ink ${ring}`}>
              {brand.name}
              <span aria-hidden="true" className="ml-0.5 inline-block h-2 w-2 rounded-full bg-primary" />
            </Link>
            <p className="mt-4 text-[15px] leading-7 text-ink-soft">
              Thoughtfully chosen educational toys that help children learn through play, with honest guidance for parents on what each toy is for.
            </p>
          </div>

          <div className="lg:text-right">
            <p className="text-sm text-muted">Questions about a toy or an order?</p>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className={`group mt-2 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary hover:text-on-primary ${ring}`}
            >
              {SUPPORT_EMAIL}
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
            </a>
          </div>
        </div>

        {/* Link columns */}
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 border-t border-ink/[0.08] py-12 sm:grid-cols-4">
          {ages.length > 0 && col("Shop by age", ages.map((a) => ({ label: a.label, href: `/age/${a.slug}` })))}
          {col("Explore", [
            { label: "All toys", href: "/shop" },
            ...categories.slice(0, 5).map((c) => ({ label: c.name, href: `/category/${c.slug}` })),
            { label: "Collections", href: "/collections" },
            ...(articles.length ? [{ label: "Learning hub", href: "/learn" }] : []),
          ])}
          {col("Customer care", [
            { label: "Track order", href: "/track" },
            { label: "Shipping & returns", href: "/info#shipping" },
            { label: "Wishlist", href: "/wishlist" },
            { label: "Your cart", href: "/cart" },
            { label: "Contact us", href: "/info#contact" },
          ])}
          {col("Company", [
            { label: "About us", href: "/info#about" },
            { label: "Privacy policy", href: "/info#privacy" },
            { label: "Terms & conditions", href: "/info#terms" },
          ])}
        </nav>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-ink/[0.08] py-6 text-xs text-muted sm:flex-row">
          <p>&copy; {year} {brand.name}. All rights reserved.</p>
          <p className="flex flex-wrap items-center justify-center gap-1.5">
            <span>Secure payments by Razorpay</span>
            {["UPI", "Cards", "Net banking"].map((m) => (
              <span key={m} className="rounded-md border border-ink/10 px-2 py-0.5 font-medium text-ink-soft">{m}</span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}