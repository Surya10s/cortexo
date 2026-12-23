import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/constants";
import { AGE_GROUPS } from "@/lib/taxonomy";
import { AGE_GUIDES } from "@/lib/ageGuides";
import { brand } from "@/theme/theme.config";
import { business } from "@/lib/business";
import { getArticles, getTaxonomyCounts } from "@/lib/data";
import { BrandLogo } from "./BrandLogo";

const ring = "focus:outline-none focus-visible:ring-2 focus-visible:ring-sun focus-visible:ring-offset-2 focus-visible:ring-offset-primary";
const linkCls = `inline-flex min-h-[36px] items-center rounded text-[15px] text-on-primary/80 transition-colors hover:text-on-primary ${ring}`;

export default async function Footer() {
  const [counts, articles] = await Promise.all([getTaxonomyCounts(), getArticles()]);
  const ages = AGE_GROUPS.filter((a) => (counts.ages[a.slug] ?? 0) > 0);
  const year = new Date().getFullYear();

  const col = (title: string, links: { label: string; href: string }[]) => (
    <div>
      <h2 className="mb-3 font-heading text-base font-semibold !text-on-primary">{title}</h2>
      <ul>{links.map((l) => <li key={l.href + l.label}><Link href={l.href} className={linkCls}>{l.label}</Link></li>)}</ul>
    </div>
  );

  return (
    <footer className="mt-20 bg-primary font-body text-on-primary">
      <div className="container-x">
        {/* Brand + help */}
        <div className="grid gap-10 py-12 lg:grid-cols-[1.1fr_2fr] lg:gap-16 lg:py-16">
          <div className="max-w-sm">
            <Link href="/" className={`inline-block rounded-lg ${ring}`} aria-label={`${brand.name} home`}>
              <BrandLogo tone="dark" className="h-12 w-auto" />
            </Link>
            <p className="mt-5 text-[15px] leading-7 text-on-primary/80">
              A small collection of educational toys for ages 0 to 12. Less choice, better choices, more meaningful play.
            </p>
            <p className="mt-6 text-sm text-on-primary/80">Questions about a toy or an order?</p>
            {business.phone && <a href={`tel:${business.phone.replace(/[^+\d]/g, "")}`} className={`${linkCls} mr-4 font-semibold`}>{business.phone}</a>}
            <a href={`mailto:${SUPPORT_EMAIL}`} className={`mt-2 inline-flex min-h-[44px] items-center rounded-full bg-accent px-5 text-sm font-semibold text-primary transition hover:brightness-95 ${ring}`}>
              {SUPPORT_EMAIL}
            </a>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            {col("Shop", [
              { label: "All toys", href: "/shop" },
              { label: "Find by birthday", href: "/#birthday" },
              { label: "New arrivals", href: "/shop?sort=new" },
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
              { label: "Buying guides by age", href: `/toys-for/${AGE_GUIDES[0].slug}` },
              { label: "Privacy policy", href: "/info#privacy" },
              { label: "Terms & conditions", href: "/info#terms" },
            ])}
          </nav>
        </div>

        <div className="flex flex-col gap-3 border-t border-on-primary/15 py-6 text-[13px] text-on-primary/70 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} {business.legalName ?? brand.name}{business.address ? `, ${business.address}` : ""}{business.gstin ? ` · GSTIN ${business.gstin}` : ""}</p>
          <p>Secure payments by Razorpay: UPI, cards and net banking</p>
        </div>
      </div>
    </footer>
  );
}
