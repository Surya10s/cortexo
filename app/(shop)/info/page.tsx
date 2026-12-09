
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
    <div className="-mx-4 -my-8 bg-[#faf9f6] text-stone-900">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#171714] px-5 py-20 text-white sm:py-28">
        <div className="absolute -right-24 -top-32 h-80 w-80 rounded-full bg-white/[0.05] blur-3xl" />
        <div className="relative mx-auto max-w-6xl">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-stone-400">
            WE ARE HERE TO HELP
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">
            Everything you need
            <br />
            <span className="text-stone-400">to know.</span>
          </h1>
          <p className="mt-6 max-w-xl text-sm leading-7 text-stone-400 sm:text-base">
            From getting to know us to understanding your order,
            shipping and policies. Find all the important information
            in one place.
          </p>
          <a
            href="#information"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 text-sm font-semibold text-stone-900 transition hover:bg-stone-200"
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
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-stone-500">
              CUSTOMER INFORMATION
            </p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Good to know.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-stone-500">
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
              className="shrink-0 rounded-full border border-stone-200 bg-white px-5 py-3 text-sm transition hover:border-stone-900 hover:bg-stone-900 hover:text-white"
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
              className="group scroll-mt-8 rounded-2xl border border-stone-200/80 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-stone-300 hover:shadow-xl hover:shadow-stone-900/[0.04] sm:p-9"
            >
              <div className="mb-8 flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f5f3ef] text-2xl text-stone-800">
                  {item.icon}
                </span>
                <span className="text-sm font-medium tracking-widest text-stone-300">
                  {item.number}
                </span>
              </div>

              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-stone-400">
                {item.subtitle}
              </p>

              <h3 className="mb-4 text-2xl font-semibold tracking-tight">
                {item.title}
              </h3>

              <p className="text-sm leading-7 text-stone-600">
                {item.description}
              </p>

              {item.details && (
                <ul className="mt-6 space-y-3 border-t border-stone-100 pt-6">
                  {item.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex gap-3 text-sm leading-6 text-stone-600"
                    >
                      <span className="mt-0.5 text-stone-400">✓</span>
                      {detail}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>

        {/* Support banner */}
        <div id="contact" className="mt-8 scroll-mt-8 overflow-hidden rounded-2xl bg-[#eae7df] p-8 sm:p-12">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
                STILL HAVE QUESTIONS?
              </p>
              <h2 className="text-3xl font-semibold tracking-tight">
                We're happy to help.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-stone-600">
                Have a question about your order or need assistance?
                Our support team is just an email away.
              </p>
            </div>

            <a
              href={`mailto:${email}`}
              className="inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-stone-900 px-7 py-4 text-sm font-semibold text-white transition hover:bg-stone-700"
            >
              Contact support <span>↗</span>
            </a>
          </div>
        </div>
      </section>

      <div className="border-t border-stone-200 py-7 text-center text-xs text-stone-400">
        Need help? Reach us at{" "}
        <a href={`mailto:${email}`} className="text-stone-700 underline">
          {email}
        </a>
      </div>
    </div>
  );
}
