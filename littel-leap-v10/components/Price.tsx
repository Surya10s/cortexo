import { discountPercent, formatINR } from "@/lib/constants";

export default function Price({ price, mrp, large = false, showOff = true }: { price?: number | null; mrp?: number | null; large?: boolean; showOff?: boolean }) {
  if (typeof price !== "number") return null;
  const off = discountPercent(price, mrp);
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className={large ? "font-heading text-[1.75rem] font-extrabold tracking-[-0.01em]" : "font-semibold"}>{formatINR(price)}</span>
      {off > 0 && mrp && (
        <>
          <span className="text-sm text-muted line-through">{formatINR(mrp)}</span>
          {showOff && <span className="text-sm font-semibold text-success">{off}% off</span>}
        </>
      )}
    </span>
  );
}