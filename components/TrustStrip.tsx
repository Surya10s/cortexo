import { ReturnIcon, ShieldIcon, TruckIcon, LockIcon } from "./Icons";
import { FREE_SHIPPING_ABOVE_PAISE, formatINR } from "@/lib/constants";

/** Four small reassurances between hairlines. */
export default function TrustStrip({ compact = false }: { compact?: boolean }) {
  const items = [
    { Icon: TruckIcon, t: "Free shipping", d: `On orders above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}` },
    { Icon: LockIcon, t: "Secure checkout", d: "UPI, cards & net banking via Razorpay" },
    { Icon: ShieldIcon, t: "Thoughtful play", d: "Every toy listed with age & safety guidance" },
    { Icon: ReturnIcon, t: "Easy returns", d: "See our shipping & returns policy" },
  ];
  return (
    <ul className={`grid gap-5 border-y border-line py-5 lg:gap-6 ${compact ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-4"}`}>
      {items.map(({ Icon, t, d }) => (
        <li key={t} className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center text-primary"><Icon className="h-[22px] w-[22px]" /></span>
          <span className="min-w-0"><span className="block text-xs font-semibold text-ink sm:text-sm">{t}</span><span className="mt-0.5 block text-[11px] leading-4 text-muted sm:text-xs">{d}</span></span>
        </li>
      ))}
    </ul>
  );
}
