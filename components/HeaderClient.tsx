"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { useWishlist } from "./WishlistProvider";
import SearchBox from "./SearchBox";
import { HeartIcon, SearchIcon, CloseIcon } from "./Icons";
import { brand } from "@/theme/theme.config";

export type NavData = {
  ages: { slug: string; label: string; emoji: string }[];
  skills: { slug: string; label: string; emoji: string }[];
  categories: { slug: string; name: string }[];
  hasCollections: boolean;
  hasArticles: boolean;
};

type Tile = { label: string; hint: string; href: string };

const MINOR_LINKS = [
  { label: "Shipping & returns", href: "/info#shipping" },
  { label: "Privacy", href: "/info#privacy" },
  { label: "Terms", href: "/info#terms" },
];

export function SiteHeader({ nav }: { nav: NavData }) {
  const { count, ready } = useCart();
  const wish = useWishlist();
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const progressRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [menuTop, setMenuTop] = useState(72);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const searchBtn = useRef<HTMLButtonElement>(null);
  const searchPanel = useRef<HTMLDivElement>(null);

  const tiles: Tile[] = [
    { label: "Shop all toys", hint: "Browse everything", href: "/shop" },
    ...(nav.hasCollections ? [{ label: "Gifts & collections", hint: "Ready-made ideas", href: "/collections" }] : []),
    ...(nav.hasArticles ? [{ label: "Learning hub", hint: "Guides for parents", href: "/learn" }] : []),
    { label: "Track your order", hint: "Where's my parcel?", href: "/track" },
    { label: "Contact us", hint: "Say hello", href: "/info#contact" },
    { label: "About us", hint: "Our story", href: "/info#about" },
  ];

  // Scroll effect and progress stripe
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      // Two thresholds so the bar never flickers when you stop right at the edge.
      setScrolled((was) => (was ? y > 8 : y > 32));
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // The menu starts right under the header (which sits below the announcement bar until you scroll),
  // so its first link is never hidden behind the header.
  useEffect(() => {
    if (!open) return;
    const measure = () => setMenuTop(Math.max(0, Math.round(headerRef.current?.getBoundingClientRect().bottom ?? 72)));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open]);

  // Close everything after navigation
  useEffect(() => { setOpen(false); setSearchOpen(false); }, [pathname]);

  // Lock page scroll while the menu is open; Escape closes menu / search
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (open) { setOpen(false); buttonRef.current?.focus(); }
      else if (searchOpen) { setSearchOpen(false); searchBtn.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open, searchOpen]);

  // Click outside the search panel closes it
  useEffect(() => {
    if (!searchOpen) return;
    const away = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!searchPanel.current?.contains(t) && !searchBtn.current?.contains(t)) setSearchOpen(false);
    };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [searchOpen]);

  const isCurrent = (href: string) => !href.includes("#") && (pathname === href || pathname.startsWith(href + "/"));
  const wishCount = wish.ready ? wish.ids.length : 0;

  return (
    <>
      <style>{`
        html { scroll-padding-top: 84px; scroll-behavior: smooth; scrollbar-gutter: stable; }
        @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
        :root { --spring: cubic-bezier(.34,1.56,.64,1); --ease: cubic-bezier(.22,1,.36,1); }

        /* Bar: transparent at the top, frosted glass once you scroll */
        .snav {
          position: sticky; top: 0; z-index: 70; height: 68px; box-sizing: border-box;
          padding: 0 clamp(14px, 4vw, 40px);
          display: grid; grid-template-columns: 1fr auto 1fr; align-items: center;
          background: transparent;
          border-bottom: 1px solid transparent;
          /* Fixed height: animating the height of a sticky bar moves the page and makes it jump while scrolling. */
          transition: background .35s var(--ease), border-color .35s var(--ease), box-shadow .35s var(--ease);
        }
        .snav.is-scrolled {
          background: rgb(var(--color-canvas) / .72);
          -webkit-backdrop-filter: saturate(180%) blur(18px); backdrop-filter: saturate(180%) blur(18px);
          border-bottom-color: rgb(var(--color-ink) / .07);
          box-shadow: 0 8px 30px -18px rgb(var(--color-ink) / .25);
        }
        .snav.is-open { background: transparent; border-bottom-color: transparent; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
        .snav a, .snav button, .smenu a, .smenu button { -webkit-tap-highlight-color: transparent; }
        .snav :focus-visible, .smenu :focus-visible { outline: 2px solid rgb(var(--color-primary)); outline-offset: 3px; border-radius: 14px; }

        /* Brand: clean wordmark with an accent dot; letters lift gently on hover */
        .sbrand {
          grid-column: 2; justify-self: center; display: flex; align-items: center; gap: 8px;
          color: rgb(var(--color-ink)); text-decoration: none;
          font-family: var(--font-heading), system-ui, sans-serif; font-weight: 700;
          font-size: clamp(19px, 5vw, 23px); letter-spacing: -0.035em; white-space: nowrap;
        }
        .sbrand-word { display: inline-flex; align-items: baseline; }
        .sbrand-word span { display: inline-block; transition: transform .3s var(--spring); }
        .sbrand-word::after {
          content: ""; width: .28em; height: .28em; margin-left: .08em; border-radius: 50%;
          background: rgb(var(--color-primary)); align-self: flex-end; margin-bottom: .2em;
          transition: transform .4s var(--spring);
        }
        .sbrand:hover .sbrand-word span { animation: lift .5s var(--spring) both; animation-delay: calc(var(--i) * 30ms); }
        .sbrand:hover .sbrand-word::after { transform: scale(1.5); }
        @keyframes lift { 0%,100% { transform: translateY(0); } 45% { transform: translateY(-4px); } }

        /* Icon buttons: menu, search, wishlist, cart */
        .sbub {
          position: relative; width: 42px; height: 42px; border: none; padding: 0; cursor: pointer;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
          color: rgb(var(--color-ink)); background: transparent; border-radius: 14px;
          transition: transform .25s var(--spring), background .2s, color .2s;
        }
        @media (min-width: 480px) { .sbub { width: 44px; height: 44px; } }
        .sbub svg { width: 22px; height: 22px; }
        .sbub:hover { background: rgb(var(--color-ink) / .06); }
        .sbub:active { transform: scale(.92); }
        .sbub[aria-expanded="true"] { background: rgb(var(--color-ink) / .08); }
        .sham { grid-column: 1; justify-self: start; z-index: 72; }
        .sham i {
          position: absolute; left: 50%; width: 20px; margin-left: -10px; height: 2px;
          background: currentColor; border-radius: 2px;
          transition: transform .4s var(--spring), top .4s var(--spring), width .3s var(--ease), opacity .2s;
        }
        .sham i:nth-child(1) { top: calc(50% - 6px); }
        .sham i:nth-child(2) { top: calc(50% - 1px); width: 13px; }
        .sham i:nth-child(3) { top: calc(50% + 4px); }
        .sham:hover i:nth-child(2) { width: 20px; }
        .sham[aria-expanded="true"] i:nth-child(1) { top: calc(50% - 1px); transform: rotate(45deg); }
        .sham[aria-expanded="true"] i:nth-child(2) { opacity: 0; transform: scaleX(0); }
        .sham[aria-expanded="true"] i:nth-child(3) { top: calc(50% - 1px); transform: rotate(-45deg); }
        .sright { grid-column: 3; justify-self: end; display: flex; align-items: center; gap: 4px; z-index: 72; }
        .swish { display: none; }
        @media (min-width: 480px) { .swish { display: flex; } }
        /* Cart is the one solid button, so it reads as the main action */
        .sright > .sbub:last-child { color: rgb(var(--color-canvas)); background: rgb(var(--color-ink)); border-radius: 999px; margin-left: 4px; }
        .sright > .sbub:last-child:hover { background: rgb(var(--color-primary)); color: rgb(var(--color-on-primary)); transform: translateY(-1px); }
        .sbadge {
          position: absolute; top: -3px; right: -3px; min-width: 19px; height: 19px; padding: 0 5px; box-sizing: border-box;
          border-radius: 999px; background: rgb(var(--color-primary)); color: rgb(var(--color-on-primary));
          border: 2px solid rgb(var(--color-canvas));
          font-family: var(--font-body), system-ui, sans-serif; font-weight: 700; font-size: 10px; line-height: 1;
          display: flex; align-items: center; justify-content: center; animation: pop .4s var(--spring);
        }
        .sright > .sbub:last-child .sbadge { background: rgb(var(--color-warning)); color: rgb(var(--color-ink)); }
        @keyframes pop { from { transform: scale(0); } to { transform: scale(1); } }

        /* Scroll progress: a hairline along the bottom edge */
        .sprog-track { position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; overflow: hidden; opacity: 0; transition: opacity .3s; pointer-events: none; }
        .is-scrolled .sprog-track { opacity: 1; }
        .is-open .sprog-track { opacity: 0; }
        .sprog { height: 100%; background: linear-gradient(90deg, rgb(var(--color-primary)), rgb(var(--color-secondary))); transform: scaleX(0); transform-origin: left; }

        /* Search panel */
        .ssearch {
          position: absolute; left: clamp(14px, 4vw, 40px); right: clamp(14px, 4vw, 40px); top: calc(100% + 10px); z-index: 71;
          max-width: 640px; margin: 0 auto; padding: 10px; border-radius: 22px;
          background: rgb(var(--color-surface) / .9);
          -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px);
          border: 1px solid rgb(var(--color-ink) / .08);
          box-shadow: 0 24px 60px -20px rgb(var(--color-ink) / .35);
          animation: drop .35s var(--ease);
        }
        @keyframes drop { from { opacity: 0; transform: translateY(-8px) scale(.98); } to { opacity: 1; transform: none; } }

        /* Full-screen menu */
        .smenu {
          position: fixed; inset: 0; z-index: 68; background: rgb(var(--color-canvas)); color: rgb(var(--color-ink));
          overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column;
          padding: calc(var(--menu-top, 72px) + 20px) clamp(18px, 6vw, 56px) 36px;
          opacity: 0; visibility: hidden; pointer-events: none; transition: opacity .3s ease, visibility 0s .3s;
        }
        .smenu.is-open { opacity: 1; visibility: visible; pointer-events: auto; transition: opacity .3s ease, visibility 0s; }
        .sinner { position: relative; margin: 0 auto; width: 100%; max-width: 640px; }

        /* Main links: big type list */
        .smgrid { list-style: none; margin: 0; padding: 0; border-top: 1px solid rgb(var(--color-ink) / .08); }
        .smgrid li { border-bottom: 1px solid rgb(var(--color-ink) / .08); opacity: 0; transform: translateY(12px); transition: opacity .4s var(--ease), transform .6s var(--ease); }
        .smenu.is-open .smgrid li { opacity: 1; transform: none; }
        .smtile {
          display: grid; grid-template-columns: auto 1fr auto; align-items: baseline; column-gap: 16px;
          padding: 18px 2px; text-decoration: none; color: rgb(var(--color-ink));
        }
        .smnum { font-family: var(--font-body), system-ui, sans-serif; font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; color: rgb(var(--color-ink) / .35); transition: color .2s; }
        .smtitle {
          font-family: var(--font-heading), system-ui, sans-serif; font-weight: 600; font-size: clamp(24px, 6.5vw, 34px);
          letter-spacing: -0.035em; line-height: 1.05; transition: transform .35s var(--ease), color .2s;
        }
        .smhint { font-family: var(--font-body), system-ui, sans-serif; font-size: 13px; color: rgb(var(--color-ink) / .5); text-align: right; white-space: nowrap; transition: color .2s; }
        .smhint::after { content: "→"; display: inline-block; margin-left: 8px; transition: transform .3s var(--ease); }
        @media (max-width: 479px) { .smhint { font-size: 0; } .smhint::after { font-size: 18px; margin-left: 0; } }
        .smtile:hover .smtitle { transform: translateX(6px); }
        .smtile:hover .smnum, .smtile[aria-current="page"] .smnum { color: rgb(var(--color-primary)); }
        .smtile:hover .smhint { color: rgb(var(--color-ink)); }
        .smtile:hover .smhint::after { transform: translateX(4px); }
        .smtile[aria-current="page"] .smtitle { color: rgb(var(--color-primary)); }

        /* Browse groups (age, skill, category) */
        .sgroups { margin-top: 36px; display: grid; gap: 22px; opacity: 0; transition: opacity .4s .3s; }
        .smenu.is-open .sgroups { opacity: 1; }
        .sgroups h2 { margin: 0 0 10px; font-family: var(--font-body), system-ui, sans-serif; font-size: 11px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: rgb(var(--color-ink) / .45); }
        .spills { display: flex; flex-wrap: wrap; gap: 6px; list-style: none; margin: 0; padding: 0; }
        .spills a {
          display: inline-flex; align-items: center; padding: 8px 14px; border-radius: 999px; text-decoration: none;
          font-family: var(--font-body), system-ui, sans-serif; font-size: 14px; font-weight: 500; color: rgb(var(--color-ink));
          border: 1px solid rgb(var(--color-ink) / .12);
          transition: background .2s, color .2s, border-color .2s;
        }
        .spills a:hover { background: rgb(var(--color-ink)); border-color: rgb(var(--color-ink)); color: rgb(var(--color-canvas)); }

        /* Footer of the menu */
        .smenu-foot { margin-top: 36px; padding-top: 22px; border-top: 1px solid rgb(var(--color-ink) / .08); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 18px; opacity: 0; transition: opacity .4s .35s; }
        .smenu.is-open .smenu-foot { opacity: 1; }
        .sminor { display: flex; flex-wrap: wrap; gap: 4px 18px; }
        .sminor a { font-family: var(--font-body), system-ui, sans-serif; font-size: 13px; font-weight: 500; color: rgb(var(--color-ink) / .55); text-decoration: none; padding: 4px 0; transition: color .2s; }
        .sminor a:hover { color: rgb(var(--color-ink)); text-decoration: underline; text-underline-offset: 4px; }
        .scta {
          display: inline-flex; align-items: center; gap: 8px;
          font-family: var(--font-body), system-ui, sans-serif; font-weight: 600; font-size: 14px;
          color: rgb(var(--color-canvas)); background: rgb(var(--color-ink)); text-decoration: none;
          padding: 13px 22px; border-radius: 999px; transition: background .2s, color .2s;
        }
        .scta span { transition: transform .25s var(--ease); }
        .scta:hover { background: rgb(var(--color-primary)); color: rgb(var(--color-on-primary)); }
        .scta:hover span { transform: translateX(3px); }

        @media (prefers-reduced-motion: reduce) {
          .snav, .smenu, .smgrid li, .smtitle, .sbub, .sham i, .scta, .spills a, .sminor a, .ssearch { transition-duration: .01ms !important; }
          .sbadge, .ssearch, .sbrand:hover .sbrand-word span { animation: none !important; }
        }
      `}</style>

      <header ref={headerRef} className={`snav${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
        <button ref={buttonRef} type="button" className="sbub sham" onClick={() => { setOpen((o) => !o); setSearchOpen(false); }}
          aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="site-menu">
          <i /><i /><i />
        </button>

        <Link href="/" className="sbrand" aria-label={`${brand.name} home`} onClick={() => setOpen(false)}>
          <span className="sbrand-word" aria-hidden="true">
            {brand.name.split("").map((ch, i) => (
              <span key={i} style={{ ["--i" as string]: i }}>{ch === " " ? " " : ch}</span>
            ))}
          </span>
        </Link>

        <div className="sright">
          <button ref={searchBtn} type="button" className="sbub" onClick={() => { setSearchOpen((v) => !v); setOpen(false); }} aria-label={searchOpen ? "Close search" : "Search"} aria-expanded={searchOpen}>
            {searchOpen ? <CloseIcon className="h-6 w-6" /> : <SearchIcon className="h-6 w-6" />}
          </button>
          <Link href="/wishlist" className="sbub swish" aria-label={`Wishlist${wishCount ? `, ${wishCount} saved` : ""}`} onClick={() => setOpen(false)}>
            <HeartIcon className="h-6 w-6" />
            {wishCount > 0 && <span key={wishCount} className="sbadge" aria-hidden="true">{wishCount}</span>}
          </Link>
          <Link href="/cart" className="sbub" aria-label={ready && count > 0 ? `Cart, ${count} items` : "Cart"} onClick={() => setOpen(false)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6" />
            </svg>
            {ready && count > 0 && <span key={count} className="sbadge" aria-hidden="true">{count}</span>}
          </Link>
        </div>

        {searchOpen && (
          <div ref={searchPanel} className="ssearch"><SearchBox autoFocus onNavigate={() => setSearchOpen(false)} /></div>
        )}

        <div className="sprog-track" aria-hidden="true"><div className="sprog" ref={progressRef} /></div>
      </header>

      <div id="site-menu" className={`smenu${open ? " is-open" : ""}`} aria-hidden={!open} inert={!open}
        style={{ ["--menu-top" as string]: `${menuTop}px` }}>
        <div className="sinner">
          <ul className="smgrid">
            {tiles.map((l, i) => (
              <li key={l.href} style={{ transitionDelay: open ? `${0.05 + i * 0.06}s` : "0s" }}>
                <Link href={l.href} className="smtile" aria-current={isCurrent(l.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                  <span className="smnum" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <span className="smtitle">{l.label}</span>
                  <span className="smhint">{l.hint}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="sgroups">
            {nav.ages.length > 0 && (
              <section aria-label="Shop by age"><h2>Shop by age</h2>
                <ul className="spills">{nav.ages.map((a) => <li key={a.slug}><Link href={`/age/${a.slug}`} onClick={() => setOpen(false)}>{a.label}</Link></li>)}</ul></section>
            )}
            {nav.skills.length > 0 && (
              <section aria-label="Shop by skill"><h2>Shop by skill</h2>
                <ul className="spills">{nav.skills.map((s) => <li key={s.slug}><Link href={`/skills/${s.slug}`} onClick={() => setOpen(false)}>{s.label}</Link></li>)}</ul></section>
            )}
            {nav.categories.length > 0 && (
              <section aria-label="Categories"><h2>Categories</h2>
                <ul className="spills">{nav.categories.map((c) => <li key={c.slug}><Link href={`/category/${c.slug}`} onClick={() => setOpen(false)}>{c.name}</Link></li>)}</ul></section>
            )}
          </div>

          <div className="smenu-foot">
            <div className="sminor">
              <Link href="/wishlist" onClick={() => setOpen(false)}>Wishlist</Link>
              {MINOR_LINKS.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</Link>)}
            </div>
            <Link href="/shop" className="scta" onClick={() => setOpen(false)}>Shop all toys <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </div>
    </>
  );
}