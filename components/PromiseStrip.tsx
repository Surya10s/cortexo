import { Lock, PackageCheck, RotateCcw, Truck } from "lucide-react";
import Link from "next/link";
import { FREE_SHIPPING_ABOVE_PAISE, formatINR } from "@/lib/constants";
import { business, returnDays } from "@/lib/business";

/** Only facts the shop can keep: they come from the same settings that checkout and the policies use. */
export default function PromiseStrip({ className = "" }: { className?: string }) {
  const days = returnDays();
  const items = [
    { Icon: Truck, title: `Free shipping above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}`, href: "/info#shipping" },
    { Icon: PackageCheck, title: `Dispatched in ${business.dispatchTime}`, href: "/info#shipping" },
    { Icon: RotateCcw, title: days ? `${days}-day returns` : "Returns and refunds", href: "/info#returns" },
    { Icon: Lock, title: "Secure payment by Razorpay", href: "/info#privacy" },
  ];
  return (
    <ul className={`grid grid-cols-2 gap-x-4 gap-y-1 lg:grid-cols-4 ${className}`} aria-label="Shopping with us">
      {items.map(({ Icon, title, href }) => (
        <li key={title}>
          <Link href={href} className="flex min-h-[48px] items-center gap-2.5 rounded-lg text-[13px] font-semibold leading-snug text-ink-soft transition-colors hover:text-primary sm:text-sm lg:justify-center">
            <Icon className="h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />{title}
          </Link>
        </li>
      ))}
    </ul>
  );
}
