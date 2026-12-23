import Link from "next/link";
import { Plus } from "lucide-react";
import { business, returnDays } from "@/lib/business";
import { FREE_SHIPPING_ABOVE_PAISE, PREPAID_PCT, SHIPPING_FLAT_PAISE, formatINR } from "@/lib/constants";

/** The questions parents ask before a first order. Every figure comes from the settings checkout uses, so it cannot go out of date. */
export default function GoodToKnow() {
  const days = returnDays();
  const link = "font-semibold text-primary underline underline-offset-4";
  const items = [
    { q: "How do I choose the right toy?", a: <>Start with <a href="#birthday" className={link}>your child&rsquo;s birthday</a>. Then open a toy to see the age it suits, the skills it practises and how to play it together.</> },
    { q: "What does delivery cost?", a: <>It&rsquo;s free on orders above {formatINR(FREE_SHIPPING_ABOVE_PAISE)}, and {formatINR(SHIPPING_FLAT_PAISE)} below that. We dispatch in {business.dispatchTime}.</> },
    { q: "How can I pay?", a: <>By UPI, card or net banking, through Razorpay. You get an extra {PREPAID_PCT}% off for paying online.</> },
    { q: "What if something isn’t right?", a: <>{days ? `You can ask for a return within ${days} days of delivery. ` : "Tell us and we will look into it. "}<Link href="/info#returns" className={link}>How returns work</Link></> },
  ];
  return (
    <section aria-labelledby="know-h" className="container-x grid gap-6 pt-16 sm:pt-24 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
      <div>
        <h2 id="know-h" className="section-title">Good to know</h2>
        <p className="mt-3 text-base leading-7 text-ink-soft">Can&rsquo;t find your answer? <Link href="/info#contact" className={link}>Ask us</Link></p>
      </div>
      <div className="border-t border-line-strong">
        {items.map(({ q, a }) => (
          <details key={q} name="good-to-know" className="group border-b border-line-strong">
            <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-3 font-heading text-lg font-semibold text-ink sm:text-xl [&::-webkit-details-marker]:hidden">
              {q}<Plus className="h-6 w-6 shrink-0 text-primary transition-transform duration-200 group-open:rotate-45" strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <p className="max-w-[60ch] pb-6 text-base leading-7 text-ink-soft">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
