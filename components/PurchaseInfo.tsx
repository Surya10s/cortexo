import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { FREE_SHIPPING_ABOVE_PAISE, SHIPPING_FLAT_PAISE, formatINR } from "@/lib/constants";
import { business, returnDays } from "@/lib/business";
import OwnerNote from "./OwnerNote";

function Row({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-line">
      <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 rounded text-[15px] font-semibold text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
        {title}<span aria-hidden="true" className="text-xl font-normal leading-none text-primary transition-transform duration-200 group-open:rotate-45">+</span>
      </summary>
      <div className="space-y-2 pb-5 text-[15px] leading-7 text-ink-soft">{children}</div>
    </details>
  );
}

/** What parents check before they buy, right beside the button. Each line shows only when the shop really has that information. */
export default function PurchaseInfo({ materials, age, safety, bis, freeShip }: { materials?: string | null; age?: string | null; safety?: string | null; bis: string | null; freeShip: boolean }) {
  const days = returnDays();
  return (
    <div className="mt-7 border-t border-line">
      <Row title="Safety and materials" open>
        {bis && <p className="flex items-start gap-2 font-semibold text-ink"><ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-success" aria-hidden="true" />ISI marked, BIS licence {bis}</p>}
        {age && <p><b className="font-semibold text-ink">Age:</b> {age}</p>}
        {materials?.trim() && <p><b className="font-semibold text-ink">Materials:</b> {materials.trim()}</p>}
        {safety?.trim() && <p><a href="#details" className="font-semibold text-primary underline decoration-primary/40 underline-offset-4">Read the safety advice for this toy</a></p>}
        {/* {!bis && <OwnerNote>the BIS licence. In Admin → Products → Specifications, add a line such as “BIS licence: CM/L-1234567”.</OwnerNote>} */}
        {!materials?.trim() && <OwnerNote>what this toy is made of, from the supplier&rsquo;s documents.</OwnerNote>}
      </Row>
      <Row title="Delivery">
        <p>Dispatched in {business.dispatchTime}. {freeShip ? "This toy ships free." : `Delivery is ${formatINR(SHIPPING_FLAT_PAISE)}, or free on orders above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}.`} We email a tracking number when it leaves.</p>
        <p>Buying a present? Add a gift message at checkout.</p>
      </Row>
      <Row title="Returns and refunds">
        <p>{days ? `Damaged, wrong or not as expected? Tell us within ${days} days of delivery.` : "If something isn't right with your order, write to us with your order number."} Approved refunds go back to the way you paid. <Link href="/info#returns" className="font-semibold text-primary underline decoration-primary/40 underline-offset-4">Full policy</Link></p>
      </Row>
    </div>
  );
}
