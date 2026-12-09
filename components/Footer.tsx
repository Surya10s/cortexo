
import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/constants";

const SHOP_NAME = "Littel Leap";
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

const linkCls = "inline-block py-1 text-sm text-muted transition-colors hover:text-ink focus:outline-none focus-visible:text-ink focus-visible:underline";

export default function Footer() {
  return (
    <footer className="mt-8 border-t border-line font-body text-ink">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className={`${display} text-xl font-bold tracking-tight`}>{SHOP_NAME}</Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-muted">
              Quality products, reliable delivery and a smooth, secure shopping experience.
            </p>
            <a href={`mailto:${SUPPORT_EMAIL}`} className="mt-3 inline-block text-sm font-medium underline-offset-4 hover:underline">
              {SUPPORT_EMAIL}
            </a>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-6 sm:col-span-2 sm:grid-cols-3 lg:col-span-3">
            {groups.map((g) => (
              <div key={g.title}>
                <h2 className="mb-2 text-sm font-semibold text-ink">{g.title}</h2>
                <ul>
                  {g.links.map((l) => (
                    <li key={l.href + l.label}><Link href={l.href} className={linkCls}>{l.label}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-line pt-5 text-xs text-muted sm:flex-row">
          <p>&copy; {new Date().getFullYear()} {SHOP_NAME}. All rights reserved.</p>
          <p>Secure payments by Razorpay: UPI, cards, net banking</p>
        </div>
      </div>
    </footer>
  );
}
