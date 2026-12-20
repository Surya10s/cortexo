"use client";
import { useEffect, useState } from "react";
import { FREE_SHIPPING_ABOVE_PAISE, PREPAID_PCT, formatINR } from "@/lib/constants";

/** Short, factual messages. Add a running offer here (e.g. a coupon code) while it is active. */
const MESSAGES = [
  `Free shipping on orders above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}`,
  `Extra ${PREPAID_PCT}% off when you pay online`,
  "Easy returns on every order",
];

/**
 * Calm announcement strip: on wide screens every message sits side by side; on phones one message shows at a time
 * and changes every 5 s with a soft fade (no scrolling ticker). It stops on hover/focus and never moves with reduced motion.
 */
export default function AnnouncementBar() {
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    if (held || MESSAGES.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % MESSAGES.length), 5000);
    return () => window.clearInterval(t);
  }, [held]);

  return (
    <div
      role="region"
      aria-label="Offers"
      className="bg-primary text-on-primary"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className="container-x flex h-9 items-center justify-center text-[13px] font-medium">
        {/* Phones: one at a time */}
        <p className="relative h-5 w-full overflow-hidden text-center md:hidden">
          {MESSAGES.map((m, n) => (
            <span key={m} aria-hidden={n !== i} className={`absolute inset-0 truncate transition-opacity duration-500 ${n === i ? "opacity-100" : "opacity-0"}`}>{m}</span>
          ))}
        </p>
        {/* Wider screens: all of them */}
        <ul className="hidden items-center gap-6 md:flex">
          {MESSAGES.map((m, n) => (
            <li key={m} className="flex items-center gap-6">
              {n > 0 && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sun" />}
              {m}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
