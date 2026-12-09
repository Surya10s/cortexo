import { discountPercent, formatINR } from "@/lib/constants";

export default function Price({ price, mrp, large = false }: { price?: number | null; mrp?: number | null; large?: boolean }) {
  if (typeof price !== "number") return null;
  const off = discountPercent(price, mrp);
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className={large ? "text-2xl font-semibold" : "font-medium"}>{formatINR(price)}</span>
      {off > 0 && mrp && (
        <>
          <span className="text-sm text-stone-500 line-through">{formatINR(mrp)}</span>
          <span className="text-sm font-medium text-green-700">{off}% off</span>
        </>
      )}
    </span>
  );
}