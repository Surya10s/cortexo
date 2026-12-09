"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "./CartProvider";


const SHOP_NAME = "Cortexo"; // change to your shop name
const WATERMARK = "Cortexo";

const MAIN_LINKS = [
  { label: "Shop", href: "/shop" },
  { label: "Track order", href: "/track" },
  { label: "About", href: "/info#about" },
  { label: "Contact", href: "/info#contact" },
];
const MINOR_LINKS = [
  { label: "Shipping & returns", href: "/info#shipping" },
  { label: "Privacy", href: "/info#privacy" },
  { label: "Terms", href: "/info#terms" },
];

export default function Navbar() {
  const { count, ready } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // shrink/blur on scroll + page progress line
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // close after navigating
  useEffect(() => setOpen(false), [pathname]);

  // lock page scroll + Escape closes while the menu is open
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

  // highlight the current page (links with a #section are not highlighted)
  const isCurrent = (href: string) =>
    !href.includes("#") && (pathname === href || pathname.startsWith(href + "/"));

  // function onSearch(e: React.FormEvent<HTMLFormElement>) {
  //   e.preventDefault();
  //   const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
  //   setOpen(false);
  //   router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  // }

  return (
    <>
      <style>{`
        html { scroll-padding-top: 76px; scroll-behavior: smooth; }
        @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
.snav {
  --ink: #fff;
  --ink-dim: rgba(255,255,255,.58);
  --line: rgba(255,255,255,.12);

  position: sticky;
  top: 0;
  z-index: 200;

  /* Keep document layout height constant */
  height: 72px;
  min-height: 72px;
  box-sizing: border-box;

  padding: 0 clamp(16px, 4vw, 48px);
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;

  background: #000;
  border-bottom: 1px solid var(--line);

  /* Never animate the actual navbar height */
  transition: background .35s, border-color .35s;
}

.snav.is-scrolled {
  height: 72px;
  background: rgba(0,0,0,.88);
  backdrop-filter: blur(16px) saturate(140%);
  -webkit-backdrop-filter: blur(16px) saturate(140%);
}
        .snav.is-open { background: transparent; border-bottom-color: transparent; backdrop-filter: none; -webkit-backdrop-filter: none; }
        .snav a, .snav button, .smenu a, .smenu button { -webkit-tap-highlight-color: transparent; }
        .snav :focus-visible, .smenu :focus-visible { outline: 2px solid #fff; outline-offset: 4px; border-radius: 2px; }

        /* Brand (center) */
        .sbrand {
          grid-column: 2; justify-self: center; color: var(--ink); text-decoration: none;
          font-family: var(--font-syne), system-ui, sans-serif; font-weight: 800;
          font-size: clamp(18px, 4.5vw, 22px); letter-spacing: -0.02em; white-space: nowrap;
          transition: opacity .2s;
        }
        .sbrand:hover { opacity: .75; }

        /* Hamburger (left): 3 lines -> X */
        .sham {
          grid-column: 1; justify-self: start; width: 44px; height: 44px; margin-left: -10px;
          background: none; border: none; cursor: pointer; position: relative; z-index: 202;
        }
        .sham i {
          position: absolute; left: 11px; right: 11px; height: 2px; background: #fff; border-radius: 2px;
          transition: transform .4s cubic-bezier(.22,1,.36,1), top .4s cubic-bezier(.22,1,.36,1), opacity .25s;
        }
        .sham i:nth-child(1) { top: 15px; }
        .sham i:nth-child(2) { top: 21px; }
        .sham i:nth-child(3) { top: 27px; }
        .sham[aria-expanded="true"] i:nth-child(1) { top: 21px; transform: rotate(45deg); }
        .sham[aria-expanded="true"] i:nth-child(2) { opacity: 0; transform: scaleX(0); }
        .sham[aria-expanded="true"] i:nth-child(3) { top: 21px; transform: rotate(-45deg); }

        /* Cart (right) */
        .scart {
          grid-column: 3; justify-self: end; position: relative; width: 44px; height: 44px; margin-right: -10px;
          display: flex; align-items: center; justify-content: center; color: #fff; border-radius: 999px;
          transition: background .2s, transform .2s; z-index: 202;
        }
        .scart:hover { background: rgba(255,255,255,.12); }
        .scart:active { transform: scale(.94); }
        .scart-badge {
          position: absolute; top: 3px; right: 1px; min-width: 18px; height: 18px; padding: 0 5px;
          border-radius: 999px; background: #fff; color: #000;
          font-family: var(--font-dm), system-ui, sans-serif; font-weight: 700; font-size: 11px;
          display: flex; align-items: center; justify-content: center;
        }

        /* Progress line */
        .sprog {
          position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: #fff;
          transform: scaleX(0); transform-origin: left; opacity: 0; transition: opacity .3s;
        }
        .is-scrolled .sprog { opacity: .9; }

        /* Full-screen menu */
        .smenu {
          position: fixed; inset: 0; z-index: 198; background: #000; overflow-y: auto;
          display: flex; flex-direction: column; justify-content: center;
          padding: 96px clamp(24px, 8vw, 64px) 40px;
          opacity: 0; visibility: hidden; pointer-events: none;
          transition: opacity .4s cubic-bezier(.22,1,.36,1), visibility 0s .4s;
        }
        .smenu.is-open { opacity: 1; visibility: visible; pointer-events: auto; transition: opacity .4s cubic-bezier(.22,1,.36,1), visibility 0s; }
        .smenu-grid {
          position: absolute; inset: 0; pointer-events: none;
          background-image: linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px);
          background-size: 56px 56px;
          -webkit-mask-image: radial-gradient(ellipse at 30% 40%, #000 20%, transparent 75%);
                  mask-image: radial-gradient(ellipse at 30% 40%, #000 20%, transparent 75%);
        }
        .smenu > * { position: relative; }
        .ssearch { display: flex; align-items: center; gap: 12px; max-width: 520px; margin-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,.25); padding-bottom: 10px; }
        .ssearch input {
          flex: 1; background: none; border: none; outline: none; color: #fff;
          font-family: var(--font-dm), system-ui, sans-serif; font-size: 17px;
        }
        .ssearch input::placeholder { color: rgba(255,255,255,.45); }
        .ssearch:focus-within { border-bottom-color: #fff; }
        .ssearch button { background: none; border: none; color: #fff; cursor: pointer; display: flex; padding: 4px; }

        .smenu ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
        .smenu li.big {
          border-bottom: 1px solid var(--line, rgba(255,255,255,.12));
          opacity: 0; transform: translateY(14px);
          transition: opacity .5s, transform .5s cubic-bezier(.22,1,.36,1);
        }
        .smenu.is-open li.big { opacity: 1; transform: none; }
        .smlink {
          display: flex; align-items: center; justify-content: space-between;
          font-family: var(--font-syne), system-ui, sans-serif; font-weight: 700;
          font-size: clamp(30px, 8.5vw, 48px); letter-spacing: -0.02em; line-height: 1;
          color: rgba(255,255,255,.55); text-decoration: none; padding: 20px 0;
          transition: color .2s, padding-left .3s cubic-bezier(.22,1,.36,1);
        }
        .smlink:hover, .smlink[aria-current="page"] { color: #fff; padding-left: 8px; }
        .smlink .dot { width: 8px; height: 8px; border-radius: 50%; background: #fff; opacity: 0; transition: opacity .2s; }
        .smlink[aria-current="page"] .dot { opacity: 1; }

        .smenu-foot { margin-top: 28px; opacity: 0; transition: opacity .5s .45s; }
        .smenu.is-open .smenu-foot { opacity: 1; }
        .sminor { display: flex; flex-wrap: wrap; gap: 8px 24px; margin-bottom: 24px; }
        .sminor a { font-family: var(--font-dm), system-ui, sans-serif; font-size: 14px; color: rgba(255,255,255,.58); text-decoration: none; }
        .sminor a:hover { color: #fff; }
        .scta {
          display: inline-block; font-family: var(--font-dm), system-ui, sans-serif; font-weight: 600; font-size: 15px;
          color: #000; background: #fff; text-decoration: none; padding: 15px 32px; border-radius: 999px; border: 1px solid #fff;
          transition: background .2s, color .2s, transform .2s;
        }
        .scta:hover { background: transparent; color: #fff; }
        .scta:active { transform: scale(.97); }

        .smark {
          position: absolute !important; right: -2vw; bottom: -2vw; pointer-events: none; user-select: none;
          font-family: var(--font-syne), system-ui, sans-serif; font-weight: 800; letter-spacing: -0.05em; line-height: .8;
          font-size: clamp(110px, 32vw, 260px); color: rgba(255,255,255,.035);
        }

        @media (prefers-reduced-motion: reduce) {
          .snav, .smenu, .smenu li.big, .smlink, .sham i, .scart { transition-duration: .01ms !important; }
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
          <i /><i /><i />
        </button>

<Link
  href="/"
  className="sbrand flex items-center gap-2"
  aria-label={`${SHOP_NAME} home`}
  onClick={() => setOpen(false)}
>
<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 24 24"
  fill="none"
  className="w-8 h-10 text-white shrink-0"
>
  {/* Brain shape */}
  <path
    d="M12 4.5C10.5 2.5 7.5 3 7 5.2
    C4.5 4.8 3.5 7.5 4.8 9.2
    C2.8 11 3.8 14 5.8 14.7
    C5.5 17.2 8 19 10 17.8
    C10.5 19.5 12 20 12 20V4.5Z"
    fill="currentColor"
  />
  <path
    d="M12 4.5C13.5 2.5 16.5 3 17 5.2
    C19.5 4.8 20.5 7.5 19.2 9.2
    C21.2 11 20.2 14 18.2 14.7
    C18.5 17.2 16 19 14 17.8
    C13.5 19.5 12 20 12 20V4.5Z"
    fill="currentColor"
  />

  {/* Brain detail */}
  <path
    d="M12 5V20M7.5 7.5C9 8 9.5 9.5 9 11
    M16.5 7.5C15 8 14.5 9.5 15 11
    M7 14C8.5 13.5 9.5 14.5 9.5 16
    M17 14C15.5 13.5 14.5 14.5 14.5 16"
    stroke="#1B2150"
    strokeWidth="1.1"
    strokeLinecap="round"
  />
</svg>
  <div>
    <div className="font-bold tracking-wide">CORTEXO</div>

  </div>
</Link>

        <Link href="/cart" className="scart" aria-label={ready && count > 0 ? `Cart, ${count} items` : "Cart"} onClick={() => setOpen(false)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="9" cy="20" r="1.5" />
            <circle cx="18" cy="20" r="1.5" />
            <path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6" />
          </svg>
          {ready && count > 0 && <span className="scart-badge" aria-hidden="true">{count}</span>}
        </Link>

        <div className="sprog" ref={progressRef} aria-hidden="true" />
      </header>

      <div id="site-menu" className={`smenu${open ? " is-open" : ""}`} aria-hidden={!open} inert={!open}>
        <div className="smenu-grid" />

        {/* <form className="ssearch" role="search" onSubmit={onSearch}>
          <label htmlFor="nav-search" className="sr-only">Search products</label>
          <input id="nav-search" name="q" type="search" placeholder="Search products..." maxLength={80} autoComplete="off" />
          <button type="submit" aria-label="Search">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </button>
        </form> */}

        <ul>
          {MAIN_LINKS.map((l, i) => (
            <li key={l.href} className="big" style={{ transitionDelay: open ? `${0.1 + i * 0.06}s` : "0s" }}>
              <Link href={l.href} className="smlink" aria-current={isCurrent(l.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                {l.label}
                <span className="dot" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="smenu-foot">
          <div className="sminor">
            {MINOR_LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</Link>
            ))}
          </div>
          <Link href="/shop" className="scta" onClick={() => setOpen(false)}>Shop all products</Link>
        </div>

        <div className="smark" aria-hidden="true">{WATERMARK}</div>
      </div>
    </>
  );
}