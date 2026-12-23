import type { Metadata } from "next";
import Link from "next/link";
import { FREE_SHIPPING_ABOVE_PAISE, SHIPPING_FLAT_PAISE, SUPPORT_EMAIL, formatINR } from "@/lib/constants";
import { brandStory, business, returnDays, whatsappUrl } from "@/lib/business";
import { FOUNDER_PHOTO } from "@/lib/banners";
import { imageSrcSet, optimizeImage } from "@/lib/image";
import { brand } from "@/theme/theme.config";
import OwnerNote from "@/components/OwnerNote";

export const metadata: Metadata = {
  title: "About us, delivery, returns and contact",
  description: `Who we are, how we choose toys, delivery and returns, and how to reach ${brand.name}.`,
  alternates: { canonical: "/info" },
};

const NAV = [["about", "About us"], ["safety", "Safety"], ["shipping", "Delivery"], ["returns", "Returns"], ["contact", "Contact"], ["privacy", "Privacy"], ["terms", "Terms"]] as const;

function Section({ id, title, tile = "", children }: { id: string; title: string; tile?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`scroll-mt-28 ${tile ? `rounded-[1.75rem] p-6 sm:p-10 ${tile}` : "border-t border-line pt-10"}`}>
      <div className="grid gap-4 lg:grid-cols-[1fr_2fr] lg:gap-12">
        <h2 id={`${id}-h`} className="section-title">{title}</h2>
        <div className="max-w-[64ch] space-y-4 text-base leading-8 text-ink-soft [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">{children}</div>
      </div>
    </section>
  );
}

export default function InfoPage() {
  const days = returnDays();
  const { founder, grievanceOfficer: go } = business;
  const chat = whatsappUrl("Hi Little Leap, I have a question.");
  const mail = <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-primary underline underline-offset-4">{SUPPORT_EMAIL}</a>;
  return (
    <div className="space-y-10 sm:space-y-14">
      <header>
        <h1 className="display-xl max-w-[16ch] !text-[2.25rem] sm:!text-5xl">Good toys, clear answers.</h1>
        <nav aria-label="On this page" className="no-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {NAV.map(([id, label]) => <a key={id} href={`#${id}`} className="chip min-h-[44px] shrink-0 !px-4 !text-sm">{label}</a>)}
        </nav>
      </header>

      <Section id="about" title={`About ${brand.name}`} tile="bg-accent">
        {FOUNDER_PHOTO && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={optimizeImage(FOUNDER_PHOTO, 640)} srcSet={imageSrcSet(FOUNDER_PHOTO, [384, 640, 828])} sizes="(min-width: 1024px) 40vw, 100vw" width={640} height={640} alt={founder.name ? `${founder.name}, founder of ${brand.name}` : `The founder of ${brand.name}`} className="aspect-square w-full max-w-sm rounded-3xl object-cover" />
        )}
        {founder.story ? <p className="whitespace-pre-line">{founder.story}</p> : brandStory.map((t) => <p key={t}>{t}</p>)}
        {founder.story && founder.name && <p className="font-heading text-lg font-semibold text-ink">{founder.name}, founder</p>}
        <p>Every toy page shows the age it suits, the skills it practises and how to play it together.</p>
        {(!founder.name || !founder.story || !FOUNDER_PHOTO) && <OwnerNote>founder name and story (lib/business.ts) and photo (public/banners/founder.jpg).</OwnerNote>}
      </Section>

      <Section id="safety" title="Safety and materials">
        <ul>
          <li>Each toy page gives the recommended age, what the toy is made of when we have it confirmed, and safety advice for that toy.</li>
          <li>Where a toy page shows an ISI mark, it also shows the BIS licence number, so you can check it yourself.</li>
          <li>Follow the age mark on the box, stay close while young children play, and put a toy away if any part breaks.</li>
        </ul>
        <p>Not sure whether a toy suits your child? Write to {mail} before you buy.</p>
      </Section>

      <Section id="shipping" title="Delivery">
        <ul>
          <li>Free on orders above {formatINR(FREE_SHIPPING_ABOVE_PAISE)}. Below that, delivery is {formatINR(SHIPPING_FLAT_PAISE)}.</li>
          <li>Orders are dispatched in {business.dispatchTime}. After that, the time depends on your address and the courier.</li>
          <li>We email a tracking number when your order leaves. You can also <Link href="/track" className="font-semibold text-primary underline underline-offset-4">track it here</Link>.</li>
        </ul>
      </Section>

      <Section id="returns" title="Returns and refunds">
        <p>{days ? `You can ask for a return within ${days} days of delivery.` : "If something isn't right with your order, contact us and we will look into it."} Write to {mail} with your order number and tell us what happened. We will reply with the next step.</p>
        {business.returnConditions.length > 0 && (
          <dl className="grid gap-3 sm:grid-cols-2">
            {business.returnConditions.map((c) => (
              <div key={c.title} className="rounded-2xl bg-surface p-5">
                <dt className="font-heading text-lg font-semibold leading-tight text-ink">{c.title}</dt>
                <dd className="mt-2 text-[15px] leading-6">{c.text}</dd>
              </div>
            ))}
          </dl>
        )}
        <p>A video of you opening the parcel helps us sort things out faster, but you don&rsquo;t need one to report a problem.</p>
        <p><b className="font-semibold text-ink">Refunds:</b> once approved, the money goes back to the way you paid, usually within 5 to 7 working days.</p>
        {(!days || business.returnConditions.length === 0) && <OwnerNote>your return period and conditions (returnDays and returnConditions in lib/business.ts).</OwnerNote>}
      </Section>

      <Section id="contact" title="Contact" tile="bg-butter">
        <p className="text-ink">Email {mail}</p>
        {business.phone && <p className="text-ink">Phone <a href={`tel:${business.phone.replace(/[^+\d]/g, "")}`} className="font-semibold text-primary underline underline-offset-4">{business.phone}</a></p>}
        {chat && <p className="text-ink">WhatsApp <a href={chat} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Chat with us</a></p>}
        {business.supportHours && <p>We answer from {business.supportHours}.</p>}
        {(business.legalName || business.address) && <address className="not-italic">{business.legalName}{business.legalName && business.address && <br />}{business.address}</address>}
        {go && <p><b className="font-semibold text-ink">Grievance officer:</b> {go.name}, {go.email}{go.phone ? `, ${go.phone}` : ""}</p>}
        {(!business.legalName || !business.address || !business.phone || !go) && <OwnerNote>business name, address, phone and grievance officer (lib/business.ts). Razorpay and Indian e-commerce rules expect them.</OwnerNote>}
      </Section>

      <Section id="privacy" title="Privacy">
        <ul>
          <li>We collect your name, address, phone and email to deliver your order and help you with it.</li>
          <li>Payments are handled by Razorpay. We never see or store your card or UPI details.</li>
          <li>We do not sell your personal information.</li>
          <li>We use Google Tag Manager, Google Analytics and the Meta Pixel to see which pages and toys people visit and to measure our ads. They use cookies.{process.env.META_CAPI_ACCESS_TOKEN ? " When you buy, we also send Meta a scrambled (hashed) form of your email and phone number, your browser type and your internet address, to match the purchase to an ad." : " We do not send them your name, phone, address or payment details."}</li>
          <li>We email you about new toys and offers only if you tick that box at checkout. Write to {mail} to stop.</li>
          <li>To see, correct or delete your data, write to {mail}.</li>
        </ul>
      </Section>

      <Section id="terms" title="Terms">
        <ul>
          <li>Prices are in Indian Rupees and include taxes.</li>
          <li>Orders depend on stock. If a toy sells out before we can send it, we refund you.</li>
          <li>If a price is clearly wrong, we may cancel the order and refund you in full.</li>
          <li>Indian law applies to purchases made here.</li>
        </ul>
      </Section>
    </div>
  );
}
