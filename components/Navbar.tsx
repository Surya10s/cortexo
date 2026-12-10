"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";

const SHOP_NAME = "Littel Leap";

// `tone` picks a theme colour for the tile, so the menu follows theme.config.ts.
const MAIN_LINKS = [
  { label: "Shop toys", hint: "Find something fun", emoji: "🧸", href: "/shop", tone: "primary" },
  { label: "Where's my order?", hint: "Track your parcel", emoji: "📦", href: "/track", tone: "warning" },
  { label: "About us", hint: "Our little story", emoji: "🌱", href: "/info#about", tone: "success" },
  { label: "Say hello", hint: "We love messages", emoji: "👋", href: "/info#contact", tone: "secondary" },
] as const;

const MINOR_LINKS = [
  { label: "Shipping & returns", href: "/info#shipping" },
  { label: "Privacy", href: "/info#privacy" },
  { label: "Terms", href: "/info#terms" },
];

export default function Navbar() {
  const { count, ready } = useCart();
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const progressRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Scroll effect and progress bar
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // Close menu after navigation
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Lock scroll and support Escape
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isCurrent = (href: string) =>
    !href.includes("#") && (pathname === href || pathname.startsWith(href + "/"));

  return (
    <>
      <style>{`
        html { scroll-padding-top: 84px; scroll-behavior: smooth; }
        @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }

        :root { --spring: cubic-bezier(.34,1.56,.64,1); }

        .snav {
          position: sticky;
          top: 0;
          z-index: 200;
          height: 72px;
          box-sizing: border-box;
          padding: 0 clamp(14px, 4vw, 40px);
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: center;
          background: rgb(var(--color-primary));
          border-radius: 0 0 28px 28px;
          box-shadow: 0 6px 0 rgb(var(--color-ink) / .08);
          transition: box-shadow .3s, background .3s;
        }
        .snav.is-scrolled { box-shadow: 0 8px 22px rgb(var(--color-ink) / .18); }
        .snav.is-open { box-shadow: none; }

        .snav a, .snav button, .smenu a, .smenu button { -webkit-tap-highlight-color: transparent; }
        .snav :focus-visible, .smenu :focus-visible {
          outline: 3px solid rgb(var(--color-warning));
          outline-offset: 3px;
          border-radius: 16px;
        }

        /* Brand: letters hop one after another on hover */
        .sbrand {
          grid-column: 2;
          justify-self: center;
          display: flex;
          align-items: center;
          gap: 8px;
          color: rgb(var(--color-on-primary));
          text-decoration: none;
          font-family: var(--font-heading), system-ui, sans-serif;
          font-weight: 800;
          font-size: clamp(19px, 5vw, 24px);
          letter-spacing: -0.01em;
          white-space: nowrap;
        }
        .sbrand-badge {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgb(var(--color-warning));
          color: rgb(var(--color-ink));
          display: grid;
          place-items: center;
          flex-shrink: 0;
          transform: rotate(-8deg);
          transition: transform .5s var(--spring);
        }
        .sbrand:hover .sbrand-badge { transform: rotate(12deg) scale(1.12); }
        .sbrand-word {
          font-weight: 900;
          font-size: 1.12em;
          letter-spacing: .01em;
          text-shadow: 0 3px 0 rgb(var(--color-ink) / .25);
        }
        /* Bouncy "ransom note" letters: each one tilted, lifted and tinted a little differently */
        .sbrand-word span { display: inline-block; transition: transform .3s var(--spring); }
        .sbrand-word span:nth-child(odd)  { rotate: -5deg; translate: 0 1px; }
        .sbrand-word span:nth-child(even) { rotate: 6deg;  translate: 0 -2px; }
        .sbrand-word span:nth-child(3n)   { color: rgb(var(--color-warning)); }
        .sbrand-word span:nth-child(5n)   { rotate: -9deg; scale: 1.12; }
        .sbrand:hover .sbrand-word span { animation: hop .55s var(--spring) both; animation-delay: calc(var(--i) * 45ms); }
        @keyframes hop { 0%,100% { transform: translateY(0); } 40% { transform: translateY(-8px) scale(1.15); } }

        /* Hamburger: round bubble */
        .sham {
          grid-column: 1;
          justify-self: start;
          width: 46px;
          height: 46px;
          border-radius: 50%;
          border: none;
          cursor: pointer;
          position: relative;
          z-index: 202;
          background: rgb(var(--color-on-primary) / .18);
          transition: transform .3s var(--spring), background .2s;
        }
        .sham:hover { background: rgb(var(--color-on-primary) / .28); transform: scale(1.08) rotate(-6deg); }
        .sham:active { transform: scale(.9); }
        .sham i {
          position: absolute;
          left: 13px;
          right: 13px;
          height: 3px;
          background: rgb(var(--color-on-primary));
          border-radius: 3px;
          transition: transform .4s var(--spring), top .4s var(--spring), opacity .2s;
        }
        .sham i:nth-child(1) { top: 15px; }
        .sham i:nth-child(2) { top: 22px; right: 19px; }
        .sham i:nth-child(3) { top: 29px; }
        .sham[aria-expanded="true"] i:nth-child(1) { top: 22px; transform: rotate(45deg); }
        .sham[aria-expanded="true"] i:nth-child(2) { opacity: 0; transform: scaleX(0); }
        .sham[aria-expanded="true"] i:nth-child(3) { top: 22px; transform: rotate(-45deg); }

        /* Cart: round bubble with a bouncy badge */
        .scart {
          grid-column: 3;
          justify-self: end;
          position: relative;
          width: 46px;
          height: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgb(var(--color-on-primary));
          background: rgb(var(--color-on-primary) / .18);
          border-radius: 50%;
          z-index: 202;
          transition: transform .3s var(--spring), background .2s;
        }
        .scart:hover { background: rgb(var(--color-on-primary) / .28); transform: scale(1.08) rotate(6deg); }
        .scart:active { transform: scale(.9); }
        .scart-badge {
          position: absolute;
          top: -4px;
          right: -4px;
          min-width: 22px;
          height: 22px;
          padding: 0 6px;
          box-sizing: border-box;
          border-radius: 999px;
          background: rgb(var(--color-warning));
          color: rgb(var(--color-ink));
          border: 2px solid rgb(var(--color-primary));
          font-family: var(--font-body), system-ui, sans-serif;
          font-weight: 800;
          font-size: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: pop .4s var(--spring);
        }
        @keyframes pop { from { transform: scale(0); } to { transform: scale(1); } }

        /* Scroll progress: a thick rounded candy stripe under the bar */
        .sprog-track {
          position: absolute;
          left: 28px;
          right: 28px;
          bottom: -10px;
          height: 6px;
          border-radius: 6px;
          overflow: hidden;
          opacity: 0;
          transition: opacity .3s;
          pointer-events: none;
        }
        .is-scrolled .sprog-track { opacity: 1; }
        .is-open .sprog-track { opacity: 0; }
        .sprog {
          height: 100%;
          border-radius: 6px;
          background: rgb(var(--color-warning));
          transform: scaleX(0);
          transform-origin: left;
        }

        /* Full-screen menu */
        .smenu {
          position: fixed;
          inset: 0;
          z-index: 198;
          background: rgb(var(--color-surface));
          color: rgb(var(--color-ink));
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 96px clamp(18px, 6vw, 56px) 36px;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transition: opacity .3s ease, visibility 0s .3s;
        }
        .smenu.is-open {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          transition: opacity .3s ease, visibility 0s;
        }
        .smenu > * { position: relative; }

        /* Floating confetti shapes */
        .sconf { position: absolute !important; inset: 0; overflow: hidden; pointer-events: none; }
        .sconf b {
          position: absolute;
          display: block;
          animation: float 6s ease-in-out infinite;
        }
        .sconf b:nth-child(1) { top: 12%; right: 10%; width: 54px; height: 54px; border-radius: 50%; background: rgb(var(--color-warning) / .35); }
        .sconf b:nth-child(2) { bottom: 14%; left: 6%; width: 40px; height: 40px; border-radius: 12px; background: rgb(var(--color-success) / .25); transform: rotate(18deg); animation-delay: -2s; }
        .sconf b:nth-child(3) { top: 46%; right: 4%; width: 26px; height: 26px; border-radius: 50%; background: rgb(var(--color-primary) / .25); animation-delay: -4s; }
        .sconf b:nth-child(4) { bottom: 8%; right: 22%; width: 34px; height: 34px; border-radius: 50%; border: 6px solid rgb(var(--color-secondary) / .25); animation-delay: -1s; }
        @keyframes float { 0%,100% { translate: 0 0; } 50% { translate: 0 -14px; } }

        /* Link tiles */
        .smgrid {
          list-style: none;
          margin: 0 auto;
          padding: 0;
          width: 100%;
          max-width: 560px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }
        .smgrid li {
          opacity: 0;
          transform: translateY(24px) scale(.9);
          transition: opacity .35s, transform .55s var(--spring);
        }
        .smenu.is-open .smgrid li { opacity: 1; transform: none; }
        .smgrid li:first-child { grid-column: 1 / -1; }

        .smtile {
          --tone: var(--color-primary);
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-height: 118px;
          box-sizing: border-box;
          padding: 16px 18px;
          border-radius: 26px;
          text-decoration: none;
          color: rgb(var(--color-ink));
          background: rgb(var(--tone) / .14);
          border: 3px solid rgb(var(--tone) / .0);
          transition: transform .35s var(--spring), border-color .2s, background .2s;
        }
        .smtile[data-tone="warning"] { --tone: var(--color-warning); }
        .smtile[data-tone="success"] { --tone: var(--color-success); }
        .smtile[data-tone="secondary"] { --tone: var(--color-secondary); }
        .smgrid li:nth-child(odd) .smtile:hover { transform: rotate(-2deg) scale(1.03); }
        .smgrid li:nth-child(even) .smtile:hover { transform: rotate(2deg) scale(1.03); }
        .smtile:active { transform: scale(.96); }
        .smtile[aria-current="page"] { border-color: rgb(var(--tone)); background: rgb(var(--tone) / .22); }

        .smemoji {
          width: 46px;
          height: 46px;
          border-radius: 50%;
          background: rgb(var(--color-surface));
          display: grid;
          place-items: center;
          font-size: 24px;
          margin-bottom: auto;
          box-shadow: 0 3px 0 rgb(var(--tone) / .35);
        }
        .smtitle {
          font-family: var(--font-heading), system-ui, sans-serif;
          font-weight: 800;
          font-size: clamp(18px, 5vw, 22px);
          letter-spacing: -0.01em;
          line-height: 1.1;
          margin-top: 10px;
        }
        .smhint {
          font-family: var(--font-body), system-ui, sans-serif;
          font-size: 13px;
          color: rgb(var(--color-ink) / .6);
        }

        /* Footer */
        .smenu-foot {
          width: 100%;
          max-width: 560px;
          margin: 26px auto 0;
          opacity: 0;
          transition: opacity .4s .35s;
        }
        .smenu.is-open .smenu-foot { opacity: 1; }
        .sminor { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
        .sminor a {
          font-family: var(--font-body), system-ui, sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: rgb(var(--color-ink) / .7);
          text-decoration: none;
          padding: 8px 14px;
          border-radius: 999px;
          background: rgb(var(--color-ink) / .06);
          transition: background .2s, transform .3s var(--spring);
        }
        .sminor a:hover { background: rgb(var(--color-primary) / .14); transform: translateY(-2px); }

        .scta {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-family: var(--font-heading), system-ui, sans-serif;
          font-weight: 800;
          font-size: 17px;
          color: rgb(var(--color-on-primary));
          background: rgb(var(--color-primary));
          text-decoration: none;
          padding: 16px 28px;
          border-radius: 999px;
          box-shadow: 0 5px 0 rgb(var(--color-ink) / .22);
          transition: transform .25s var(--spring), box-shadow .2s;
        }
        .scta:hover { transform: translateY(-2px) scale(1.02); }
        .scta:active { transform: translateY(4px); box-shadow: 0 1px 0 rgb(var(--color-ink) / .22); }

        @media (prefers-reduced-motion: reduce) {
          .snav, .smenu, .smgrid li, .smtile, .sham, .sham i, .scart, .scta, .sbrand-badge, .sminor a {
            transition-duration: .01ms !important;
          }
          .sconf b, .scart-badge, .sbrand:hover .sbrand-word span { animation: none !important; }
        }
      `}</style>

      <header className={`snav${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
        <button
          ref={buttonRef}
          type="button"
          className="sham"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="site-menu"
        >
          <i />
          <i />
          <i />
        </button>

        <Link href="/" className="sbrand" aria-label={`${SHOP_NAME} home`} onClick={() => setOpen(false)}>
          <span className="sbrand-badge" aria-hidden="true">
            <svg width="30" height="30" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Teddy bear: ears, head, snout, face */}
              <circle cx="8" cy="9" r="5" fill="rgb(var(--color-primary))" />
              <circle cx="24" cy="9" r="5" fill="rgb(var(--color-primary))" />
              <circle cx="8" cy="9" r="2.4" fill="rgb(var(--color-surface))" />
              <circle cx="24" cy="9" r="2.4" fill="rgb(var(--color-surface))" />
              <circle cx="16" cy="18" r="11" fill="rgb(var(--color-primary))" />
              <ellipse cx="16" cy="21.5" rx="5.2" ry="4" fill="rgb(var(--color-surface))" />
              <circle cx="11.5" cy="16" r="1.7" fill="rgb(var(--color-ink))" />
              <circle cx="20.5" cy="16" r="1.7" fill="rgb(var(--color-ink))" />
              <ellipse cx="16" cy="19.8" rx="2" ry="1.4" fill="rgb(var(--color-ink))" />
              <path d="M13.6 22.6c.8 1.1 1.7 1.6 2.4 1.6s1.6-.5 2.4-1.6" stroke="rgb(var(--color-ink))" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="8.6" cy="20" r="1.6" fill="rgb(var(--color-warning))" opacity=".7" />
              <circle cx="23.4" cy="20" r="1.6" fill="rgb(var(--color-warning))" opacity=".7" />
            </svg>
          </span>
          <span className="sbrand-word" aria-hidden="true">
            {SHOP_NAME.split("").map((ch, i) => (
              <span key={i} style={{ ["--i" as string]: i }}>
                {ch === " " ? "\u00A0" : ch}
              </span>
            ))}
          </span>
        </Link>

        <Link
          href="/cart"
          className="scart"
          aria-label={ready && count > 0 ? `Cart, ${count} items` : "Cart"}
          onClick={() => setOpen(false)}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="9" cy="20" r="1.5" />
            <circle cx="18" cy="20" r="1.5" />
            <path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6" />
          </svg>
          {ready && count > 0 && (
            <span key={count} className="scart-badge" aria-hidden="true">
              {count}
            </span>
          )}
        </Link>

        <div className="sprog-track" aria-hidden="true">
          <div className="sprog" ref={progressRef} />
        </div>
      </header>

      <div id="site-menu" className={`smenu${open ? " is-open" : ""}`} aria-hidden={!open} inert={!open}>
        <div className="sconf" aria-hidden="true">
          <b />
          <b />
          <b />
          <b />
        </div>

        <ul className="smgrid">
          {MAIN_LINKS.map((l, i) => (
            <li key={l.href} style={{ transitionDelay: open ? `${0.05 + i * 0.07}s` : "0s" }}>
              <Link
                href={l.href}
                className="smtile"
                data-tone={l.tone}
                aria-current={isCurrent(l.href) ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <span className="smemoji" aria-hidden="true">
                  {l.emoji}
                </span>
                <span className="smtitle">{l.label}</span>
                <span className="smhint">{l.hint}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="smenu-foot">
          <div className="sminor">
            {MINOR_LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
                {l.label}
              </Link>
            ))}
          </div>

          <Link href="/shop" className="scta" onClick={() => setOpen(false)}>
            Let&rsquo;s play! <span aria-hidden="true">🎉</span>
          </Link>
        </div>
      </div>
    </>
  );
}