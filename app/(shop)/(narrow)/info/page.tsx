
import type { Metadata } from "next";
import {
  FREE_SHIPPING_ABOVE_PAISE,
  SHIPPING_FLAT_PAISE,
  formatINR,
} from "@/lib/constants";

export const metadata: Metadata = {
  title: "Information & Support",
  description: "Learn about us, shipping, returns, privacy and terms.",
};

const email =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@example.com";

const sections = [
  {
    id: "about",
    number: "01",
    icon: "✦",
    title: "About us",
    subtitle: "A little about who we are",
    description:
      "We're passionate about bringing quality products and a great shopping experience directly to you. Our goal is simple: thoughtfully selected products, fair prices and reliable service.",
  },
  {
    id: "shipping",
    number: "02",
    icon: "📦",
    title: "Shipping & delivery",
    subtitle: "Getting your order to you",
    description:
      `Enjoy free shipping on orders above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}. Orders below this amount have a flat shipping fee of ${formatINR(SHIPPING_FLAT_PAISE)}.`,
    details: [
      "Orders are usually dispatched within 1–3 business days.",
      "Tracking details will be shared once your order ships.",
      "Delivery timelines depend on your location and courier partner.",
    ],
  },
  {
    id: "returns",
    number: "03",
    icon: "↺",
    title: "Returns & refunds",
    subtitle: "Shopping with confidence",
    description:
      "Your satisfaction matters to us. If something isn't right with your order, please contact our support team.",
    details: [
      "Contact us with your order number and the issue.",
      "Items must meet the applicable return conditions.",
      "Approved refunds are processed to the original payment method.",
    ],
  },
  {
    id: "privacy",
    number: "04",
    icon: "♧",
    title: "Privacy policy",
    subtitle: "Your information stays yours",
    description:
      "We respect your privacy and only collect information needed to process orders, provide customer support and improve your shopping experience.",
    details: [
      "We collect relevant contact and delivery information.",
      "Payments are securely processed through Razorpay.",
      "We do not sell your personal information.",
      "We use Google Analytics and the Meta Pixel to understand which pages and toys people visit and to measure our ads. They use cookies and do not receive your name, phone, address or payment details.",
      `For data-related requests, contact ${email}.`,
    ],
  },
  {
    id: "terms",
    number: "05",
    icon: "§",
    title: "Terms & conditions",
    subtitle: "A few things to know",
    description:
      "By using our website and placing an order, you agree to our applicable terms and conditions.",
    details: [
      "All prices are displayed in Indian Rupees (INR).",
      "Orders are subject to product availability.",
      "We reserve the right to correct pricing errors.",
      "Applicable Indian laws govern purchases made through this website.",
    ],
  },
];

export default function InfoPage() {
  return (
    <div className="-mx-4 -my-8 bg-canvas text-ink">
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary px-5 py-20 text-on-primary sm:py-28">
        <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-sun" />
        <div aria-hidden="true" className="absolute -bottom-10 right-40 h-32 w-48 bg-secondary shape-arch" />
        <div className="relative mx-auto max-w-6xl">
          <p className="mb-5 font-heading text-base font-semibold text-sun">
            We are here to help
          </p>
          <h1 className="max-w-3xl text-on-primary font-heading text-[2.5rem] font-extrabold leading-[1.02] tracking-[-0.015em] sm:text-6xl">
            Everything you need
            <br />
            <span>to know.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-on-primary/85 sm:text-lg">
            From getting to know us to understanding your order,
            shipping and policies. Find all the important information
            in one place.
          </p>
          <a
            href="#information"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-surface px-6 py-3 text-sm font-semibold text-ink transition hover:bg-line"
          >
            Explore information <span>↓</span>
          </a>
        </div>
      </section>

      {/* Main content */}
      <section
        id="information"
        className="mx-auto max-w-6xl scroll-mt-8 px-5 py-16 sm:py-24"
      >
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow mb-3">
              Customer information
            </p>
            <h2 className="font-heading text-3xl font-extrabold tracking-[-0.01em] sm:text-4xl">
              Good to know.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-muted">
            Clear answers and helpful details to make your shopping
            experience simple and stress-free.
          </p>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Information sections"
          className="mb-10 flex gap-2 overflow-x-auto pb-3"
        >
          {sections.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="shrink-0 rounded-full border border-line bg-surface px-5 py-3 text-sm transition hover:border-primary hover:bg-primary hover:text-white"
            >
              {item.title}
            </a>
          ))}
        </nav>

        {/* Information cards */}
        <div className="grid gap-5 md:grid-cols-2">
          {sections.map((item) => (
            <article
              key={item.id}
              id={item.id}
              className="group scroll-mt-8 rounded-2xl border border-line/80 bg-surface p-7 transition duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-xl hover:shadow-stone-900/[0.04] sm:p-9"
            >
              <div className="mb-8 flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface-alt text-2xl text-ink">
                  {item.icon}
                </span>
                <span className="text-sm font-medium tracking-widest text-subtle">
                  {item.number}
                </span>
              </div>

              <p className="mb-2 font-heading text-sm font-semibold text-primary">
                {item.subtitle}
              </p>

              <h3 className="mb-4 text-2xl font-semibold tracking-tight">
                {item.title}
              </h3>

              <p className="text-sm leading-7 text-ink-soft">
                {item.description}
              </p>

              {item.details && (
                <ul className="mt-6 space-y-3 border-t border-line pt-6">
                  {item.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex gap-3 text-sm leading-6 text-ink-soft"
                    >
                      <span className="mt-0.5 text-subtle">✓</span>
                      {detail}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>

        {/* Support banner */}
        <div id="contact" className="mt-8 scroll-mt-8 overflow-hidden rounded-2xl bg-surface-alt p-8 sm:p-12">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
            <div>
              <p className="eyebrow mb-3">
                Still have questions?
              </p>
              <h2 className="font-heading text-3xl font-extrabold tracking-[-0.01em]">
                We're happy to help.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-ink-soft">
                Have a question about your order or need assistance?
                Our support team is just an email away.
              </p>
            </div>

            <a
              href={`mailto:${email}`}
              className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-primary px-7 py-4 text-sm font-semibold text-white transition hover:bg-primary-dark"
            >
              Contact support <span>↗</span>
            </a>
          </div>
        </div>
      </section>

      <div className="border-t border-line py-7 text-center text-xs text-subtle">
        Need help? Reach us at{" "}
        <a href={`mailto:${email}`} className="text-ink-soft underline">
          {email}
        </a>
      </div>
    </div>
  );
}
