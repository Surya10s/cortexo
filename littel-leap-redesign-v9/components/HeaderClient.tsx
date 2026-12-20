"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "./CartProvider";
import { useWishlist } from "./WishlistProvider";
import SearchBox from "./SearchBox";
import { BrandLogo } from "./BrandLogo";
import { brand } from "@/theme/theme.config";
import { ageLook, skillLook } from "@/lib/brandVisuals";

export type NavData = {
  ages: { slug: string; label: string; emoji: string }[];
  skills: { slug: string; label: string; emoji: string }[];
  categories: { slug: string; name: string }[];
  hasCollections: boolean;
  hasArticles: boolean;
};

type Panel = "age" | "skill" | null;

const BESTSELLERS = "/shop?sort=bestselling";
const ABOUT = "/info#about";

export function SiteHeader({ nav }: { nav: NavData }) {
  const { count, ready } = useCart();
  const wish = useWishlist();
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false); // mobile menu
  const [panel, setPanel] = useState<Panel>(null); // desktop dropdown
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuTop, setMenuTop] = useState(72);

  const headerRef = useRef<HTMLElement>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const searchBtn = useRef<HTMLButtonElement>(null);
  const searchPanel = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);

  const closeAll = () => { setOpen(false); setPanel(null); setSearchOpen(false); };

  // A hairline and frosted background appear once the page scrolls; the bar's height never changes (no layout shift).
  useEffect(() => {
    const onScroll = () => setScrolled((was) => (was ? window.scrollY > 4 : window.scrollY > 16));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close everything after navigation.
  useEffect(() => { closeAll(); }, [pathname]);

  // The mobile menu starts right under the header, which sits below the announcement bar until you scroll.
  useEffect(() => {
    if (!open) return;
    const measure = () => setMenuTop(Math.max(0, Math.round(headerRef.current?.getBoundingClientRect().bottom ?? 72)));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open]);

  // Lock page scroll under the mobile menu; Escape closes whatever is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (open) { setOpen(false); menuBtn.current?.focus(); }
      else if (searchOpen) { setSearchOpen(false); searchBtn.current?.focus(); }
      else setPanel(null);
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open, searchOpen]);

  // Clicking outside the header closes the search panel and dropdowns.
  useEffect(() => {
    if (!searchOpen && !panel) return;
    const away = (e: MouseEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) { setSearchOpen(false); setPanel(null); }
    };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [searchOpen, panel]);

  const hoverOpen = (p: Panel) => { window.clearTimeout(hoverTimer.current); setPanel(p); setSearchOpen(false); };
  const hoverClose = () => { window.clearTimeout(hoverTimer.current); hoverTimer.current = window.setTimeout(() => setPanel(null), 160); };

  const here = (href: string) => {
    if (href.includes("#") || href.includes("?")) return false;
    return pathname === href || pathname.startsWith(href + "/");
  };
  const wishCount = wish.ready ? wish.ids.length : 0;
  const iconBtn = "relative grid h-10 w-10 sm:h-11 sm:w-11 place-items-center rounded-full text-ink transition-colors hover:bg-ink/[0.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";
  const navLink = "relative inline-flex h-11 items-center gap-1 rounded-full px-3.5 text-[15px] font-medium text-ink transition-colors hover:bg-ink/[0.05] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary aria-[current=page]:text-primary aria-expanded:bg-ink/[0.05]";
  const badge = "absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-sun px-1 text-[11px] font-bold leading-none text-ink";

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-[70] transition-[background-color,border-color,box-shadow] duration-300 ${open ? "border-b border-line bg-canvas" : scrolled || panel ? "border-b border-line bg-canvas/95 backdrop-blur-md" : "border-b border-transparent bg-canvas"}`}
      onMouseLeave={hoverClose}
    >
      <div className="container-x flex h-[68px] items-center gap-2 lg:h-[76px] lg:gap-6">
        <button ref={menuBtn} type="button" className={`${iconBtn} -ml-2 lg:hidden`} onClick={() => { setOpen((o) => !o); setSearchOpen(false); }}
          aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="site-menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        <Link href="/" className="mr-auto shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary lg:mr-0" aria-label={`${brand.name} home`}>
          <BrandLogo className="h-[21px] w-auto min-[400px]:h-6 sm:h-[30px]" />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden flex-1 justify-center lg:flex">
          <ul className="flex items-center gap-0.5">
            <li><Link href="/shop" className={navLink} aria-current={here("/shop") ? "page" : undefined}>Shop</Link></li>
            {nav.ages.length > 0 && (
              <li onMouseEnter={() => hoverOpen("age")}>
                <button type="button" className={navLink} aria-expanded={panel === "age"} aria-controls="nav-age" onClick={() => setPanel((p) => (p === "age" ? null : "age"))}>
                  Shop by age <ChevronDown className={`h-4 w-4 transition-transform ${panel === "age" ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
              </li>
            )}
            {nav.skills.length > 0 && (
              <li onMouseEnter={() => hoverOpen("skill")}>
                <button type="button" className={navLink} aria-expanded={panel === "skill"} aria-controls="nav-skill" onClick={() => setPanel((p) => (p === "skill" ? null : "skill"))}>
                  Shop by skill <ChevronDown className={`h-4 w-4 transition-transform ${panel === "skill" ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
              </li>
            )}
            <li onMouseEnter={() => setPanel(null)}><Link href={BESTSELLERS} className={navLink}>Bestsellers</Link></li>
            <li onMouseEnter={() => setPanel(null)}><Link href={ABOUT} className={navLink}>About us</Link></li>
          </ul>
        </nav>

        <div className="-mr-2 flex items-center">
          <button ref={searchBtn} type="button" className={iconBtn} onClick={() => { setSearchOpen((v) => !v); setOpen(false); setPanel(null); }}
            aria-label={searchOpen ? "Close search" : "Search toys"} aria-expanded={searchOpen}>
            {searchOpen ? <X className="h-[22px] w-[22px]" /> : <Search className="h-[22px] w-[22px]" />}
          </button>
          <Link href="/wishlist" className={iconBtn} aria-label={`Wishlist${wishCount ? `, ${wishCount} saved` : ""}`} aria-current={here("/wishlist") ? "page" : undefined}>
            <Heart className="h-[22px] w-[22px]" />
            {wishCount > 0 && <span key={wishCount} className={`${badge} motion-safe:animate-[pop_.3s_ease-out]`} aria-hidden="true">{wishCount}</span>}
          </Link>
          <Link href="/cart" className={iconBtn} aria-label={ready && count > 0 ? `Cart, ${count} items` : "Cart"} aria-current={here("/cart") ? "page" : undefined}>
            <ShoppingBag className="h-[22px] w-[22px]" />
            {ready && count > 0 && <span key={count} className={`${badge} motion-safe:animate-[pop_.3s_ease-out]`} aria-hidden="true">{count}</span>}
          </Link>
        </div>
      </div>

      {/* Search */}
      {searchOpen && (
        <div ref={searchPanel} className="border-t border-line bg-canvas">
          <div className="container-x py-4"><SearchBox autoFocus onNavigate={() => setSearchOpen(false)} /></div>
        </div>
      )}

      {/* Desktop dropdown: ages */}
      {panel === "age" && (
        <div id="nav-age" className="absolute inset-x-0 top-full hidden border-b border-line bg-surface lg:block" onMouseEnter={() => hoverOpen("age")}>
          <div className="container-x py-7">
            <ul className="grid grid-cols-5 gap-3">
              {nav.ages.map((a) => {
                const look = ageLook(a.slug);
                return (
                  <li key={a.slug}>
                    <Link href={`/age/${a.slug}`} className={`group relative flex h-full min-h-[132px] flex-col overflow-hidden rounded-2xl p-4 ${look.tile} ${look.text} focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2`}>
                      <span aria-hidden="true" className={`absolute -bottom-5 -right-5 h-16 w-16 transition-transform duration-300 group-hover:scale-110 ${look.shape} ${look.shapeClass}`} />
                      <span className="font-heading text-lg font-extrabold tracking-[-0.01em]">{a.label}</span>
                      <span className={`relative mt-1 max-w-[17ch] text-[13px] leading-snug ${look.sub}`}>{look.blurb}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* Desktop dropdown: skills */}
      {panel === "skill" && (
        <div id="nav-skill" className="absolute inset-x-0 top-full hidden border-b border-line bg-surface lg:block" onMouseEnter={() => hoverOpen("skill")}>
          <div className="container-x py-7">
            <ul className="grid grid-cols-3 gap-x-6 gap-y-1">
              {nav.skills.map((s) => {
                const { Icon, tile, icon } = skillLook(s.slug);
                return (
                  <li key={s.slug}>
                    <Link href={`/skills/${s.slug}`} className="flex items-center gap-3 rounded-xl p-2 text-[15px] font-medium text-ink transition-colors hover:bg-canvas focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tile} ${icon}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
                      {s.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      {/* Mobile menu: full screen, cream */}
      <div id="site-menu" className={`fixed inset-x-0 bottom-0 z-[69] overflow-y-auto bg-canvas transition duration-300 lg:hidden ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"}`}
        style={{ top: menuTop }} aria-hidden={!open} inert={!open}>
        <div className="container-x pb-10 pt-4">
          <ul className="border-b border-line pb-5">
            {[
              { label: "Shop all toys", href: "/shop" },
              { label: "Bestsellers", href: BESTSELLERS },
              { label: "New arrivals", href: "/shop?sort=new" },
              ...(nav.hasCollections ? [{ label: "Collections", href: "/collections" }] : []),
              ...(nav.hasArticles ? [{ label: "Learning hub", href: "/learn" }] : []),
              { label: "About us", href: ABOUT },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} aria-current={here(l.href) ? "page" : undefined}
                  className="block py-2 font-heading text-[1.75rem] font-extrabold tracking-[-0.01em] text-ink aria-[current=page]:text-primary">{l.label}</Link>
              </li>
            ))}
          </ul>

          {nav.ages.length > 0 && (
            <section aria-labelledby="m-age" className="border-b border-line py-5">
              <h2 id="m-age" className="text-sm font-semibold text-muted">Shop by age</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {nav.ages.map((a) => {
                  const look = ageLook(a.slug);
                  return (
                    <li key={a.slug}>
                      <Link href={`/age/${a.slug}`} onClick={() => setOpen(false)} className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[15px] font-semibold ${look.tile} ${look.text}`}>
                        <span aria-hidden="true" className={`h-3 w-3 ${look.shape} ${look.shapeClass === "shape-square" ? "rounded-[3px]" : look.shapeClass}`} />{a.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {nav.skills.length > 0 && (
            <section aria-labelledby="m-skill" className="border-b border-line py-5">
              <h2 id="m-skill" className="text-sm font-semibold text-muted">Shop by skill</h2>
              <ul className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
                {nav.skills.map((s) => {
                  const { Icon, tile, icon } = skillLook(s.slug);
                  return (
                    <li key={s.slug}>
                      <Link href={`/skills/${s.slug}`} onClick={() => setOpen(false)} className="flex min-h-[48px] items-center gap-3 rounded-xl py-1.5 text-base font-medium text-ink">
                        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${tile} ${icon}`}><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
                        {s.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <ul className="grid grid-cols-2 gap-x-4 gap-y-1 pt-5 text-[15px] text-ink-soft">
            {[
              { label: "Track your order", href: "/track" },
              { label: "Wishlist", href: "/wishlist" },
              { label: "Shipping & returns", href: "/info#shipping" },
              { label: "Contact us", href: "/info#contact" },
            ].map((l) => (
              <li key={l.href}><Link href={l.href} onClick={() => setOpen(false)} className="flex min-h-[44px] items-center hover:text-primary">{l.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </header>
  );
}
