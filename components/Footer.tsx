
import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/constants";

const SHOP_NAME = "Littel Leap";
const WATERMARK = "Littel Leap";
const display = "font-heading";

const groups = [
  {
    title: "Explore",
    links: [
      { label: "Shop all", href: "/shop" },
      { label: "About us", href: "/info#about" },
      { label: "Contact us", href: "/info#contact" },
    ],
  },
  {
    title: "Customer care",
    links: [
      { label: "Track order", href: "/track" },
      { label: "Shipping & returns", href: "/info#shipping" },
      { label: "Your cart", href: "/cart" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", href: "/info#privacy" },
      { label: "Terms & conditions", href: "/info#terms" },
    ],
  },
];

const linkCls =
  "relative inline-block py-1 text-sm text-white/75 transition-colors hover:text-white focus:outline-none focus-visible:text-white focus-visible:ring-2 focus-visible:ring-white after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-surface after:transition-transform after:duration-300 hover:after:scale-x-100";

export default function Footer() {
  return (
    <footer className="relative mt-8 overflow-hidden bg-primary font-body text-white">

      {/* Subtle grid texture */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          WebkitMaskImage:
            "radial-gradient(ellipse at 20% 30%, #000 10%, transparent 70%)",
          maskImage:
            "radial-gradient(ellipse at 20% 30%, #000 10%, transparent 70%)",
        }}
      />

      {/* Background watermark */}
      <div
        className={`${display} pointer-events-none absolute -bottom-6 right-[-2vw] select-none text-[clamp(110px,24vw,260px)] font-extrabold leading-[.8] tracking-[-0.05em] text-white/[0.055]`}
        aria-hidden="true"
      >
        {WATERMARK}
      </div>

      <div className="relative mx-auto max-w-6xl px-4 pb-8 pt-14 sm:pt-16">

        <div className="grid gap-12 lg:grid-cols-12">

          {/* Brand */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              className={`${display} text-2xl font-extrabold tracking-tight focus:outline-none focus-visible:ring-2 focus-visible:ring-white`}
            >
              {SHOP_NAME}
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-7 text-white/75">
              Quality products, reliable delivery and a smooth, secure shopping experience.
            </p>

            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/40 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-surface hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 7l9 6 9-6" />
              </svg>

              {SUPPORT_EMAIL}
            </a>
          </div>

          {/* Footer navigation */}
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7"
          >
            {groups.map((g) => (
              <div key={g.title}>
                <h2
                  className={`${display} mb-4 text-xs font-bold uppercase tracking-[0.2em] text-white/65`}
                >
                  {g.title}
                </h2>

                <ul className="space-y-1.5">
                  {g.links.map((l) => (
                    <li key={l.href + l.label}>
                      <Link href={l.href} className={linkCls}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-white/20 pt-6 sm:flex-row">

          <p className="text-xs text-white/70">
            &copy; {new Date().getFullYear()} {SHOP_NAME}. All rights reserved.
          </p>

          {/* Payment methods */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] uppercase tracking-wider text-white/85">

            <span className="mr-1 inline-flex items-center gap-1.5 normal-case tracking-normal text-white/75">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="5" y="11" width="14" height="9" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>

              Secured by Razorpay
            </span>

            {["UPI", "Cards", "Net banking"].map((m) => (
              <span
                key={m}
                className="rounded-full border border-white/30 px-3 py-1"
              >
                {m}
              </span>
            ))}
          </div>

          {/* Back to top */}
          <a
            href="#"
            aria-label="Back to top"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 text-white transition hover:bg-surface hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
