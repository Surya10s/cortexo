"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "./CartProvider";
import { BrandLogo } from "./BrandLogo";
import { brand } from "@/theme/theme.config";
import { ageLook } from "@/lib/brandVisuals";
import { GIFT_COLLECTION } from "@/lib/banners";

export type NavData = {
  ages: { slug: string; label: string; emoji: string }[];
  skills: { slug: string; label: string; emoji: string }[];
  categories: { slug: string; name: string }[];
  hasCollections: boolean;
  hasGifts: boolean;
  hasArticles: boolean;
};

/** The whole main navigation. Kept deliberately short: a small curated shop needs no mega-menu. */
const LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop all", href: "/shop" },
  { label: "Shop by age", href: "/#shop-by-age" },
  { label: "About us", href: "/info#about" },
  { label: "Contact", href: "/info#contact" },
];

export function SiteHeader({ nav }: { nav: NavData }) {
  const { count, ready } = useCart();
  // "Gift bundles" sits after "Shop by age", only while there is a bundle to buy.
  const links = nav.hasGifts ? [...LINKS.slice(0, 3), { label: "Gift bundles", href: `/collections/${GIFT_COLLECTION}` }, ...LINKS.slice(3)] : LINKS;
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuTop, setMenuTop] = useState(72);
  const headerRef = useRef<HTMLElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  // The mobile menu opens right under the header (which sits below the announcement bar until you scroll).
  useEffect(() => {
    if (!open) return;
    const measure = () => setMenuTop(Math.max(0, Math.round(headerRef.current?.getBoundingClientRect().bottom ?? 72)));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) { setOpen(false); menuBtn.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open]);

  const here = (href: string) => (href === "/" ? pathname === "/" : !href.includes("#") && (pathname === href || pathname.startsWith(href + "/")));
  const iconBtn = "relative grid h-11 w-11 place-items-center rounded-full text-primary transition-colors hover:bg-primary/[0.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";

  return (
    <header ref={headerRef}
      className={`sticky top-0 z-[70] border-b bg-canvas transition-[border-color,box-shadow] duration-300 ${scrolled || open ? "border-line shadow-[0_6px_20px_-18px_rgba(112,0,42,.5)]" : "border-transparent"}`}>
      <div className="container-x grid h-16 grid-cols-[1fr_auto_1fr] items-center lg:h-20 lg:grid-cols-[auto_1fr_auto] lg:gap-10">
        {/* Phone: menu button (left) */}
        <div className="lg:hidden">
          <button ref={menuBtn} type="button" className={`${iconBtn} -ml-2`} onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="site-menu">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        <Link href="/" className="justify-self-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:justify-self-start" aria-label={`${brand.name} home`}>
          <BrandLogo className="h-9 w-auto sm:h-11" />
        </Link>

        {/* Desktop links */}
        <nav aria-label="Main" className="hidden justify-center lg:flex">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={here(l.href) ? "page" : undefined}
                  className="inline-flex h-11 items-center rounded-full px-4 text-[16px] font-semibold text-ink transition-colors hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary aria-[current=page]:text-primary aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex justify-end">
          <Link href="/cart" className={`${iconBtn} -mr-2`} aria-label={ready && count > 0 ? `Cart, ${count} items` : "Cart"} aria-current={here("/cart") ? "page" : undefined}>
            <ShoppingBag className="h-6 w-6" />
            {ready && count > 0 && (
              <span key={count} aria-hidden="true"
                className="absolute right-0.5 top-0.5 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-primary px-1 text-[11px] font-bold leading-none text-on-primary motion-safe:animate-[pop_.3s_ease-out]">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Phone menu: full screen, cream */}
      <div id="site-menu" style={{ top: menuTop }} aria-hidden={!open} inert={!open}
        className={`fixed inset-x-0 bottom-0 z-[69] overflow-y-auto bg-canvas transition duration-300 lg:hidden ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"}`}>
        <div className="container-x pb-10 pt-6">
          <ul>
            {[...links, { label: "Cart", href: "/cart" }].map((l) => (
              <li key={l.href} className="border-b border-line">
                <Link href={l.href} onClick={() => setOpen(false)} aria-current={here(l.href) ? "page" : undefined}
                  className="block py-4 font-heading text-[1.75rem] font-semibold leading-none text-ink">{l.label}</Link>
              </li>
            ))}
          </ul>
          {nav.ages.length > 0 && (
            <section aria-labelledby="m-age" className="pt-7">
              <h2 id="m-age" className="text-sm font-semibold text-muted">Shop by age</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {nav.ages.map((a) => (
                  <li key={a.slug}>
                    <Link href={`/age/${a.slug}`} onClick={() => setOpen(false)}
                      className={`inline-flex min-h-[44px] items-center rounded-full px-4 text-[15px] font-semibold ${ageLook(a.slug).tile} ${ageLook(a.slug).text}`}>
                      {a.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </header>
  );
}
