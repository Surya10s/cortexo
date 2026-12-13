import { discountPercent, formatINR } from "@/lib/constants";

export default function Price({ price, mrp, large = false, showOff = true }: { price?: number | null; mrp?: number | null; large?: boolean; showOff?: boolean }) {
  if (typeof price !== "number") return null;
  const off = discountPercent(price, mrp);
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className={large ? "text-2xl font-medium" : "font-medium"}>{formatINR(price)}</span>
      {off > 0 && mrp && (
        <>
          <span className="text-sm text-muted line-through">{formatINR(mrp)}</span>
          {showOff && <span className="text-sm font-semibold text-danger">{off}% off</span>}
        </>
      )}
    </span>
  );
}