// value: 0 to 5 (can be fractional, e.g. 4.3). className sets the size, e.g. "text-xl".
export default function Stars({ value = 0, className = "text-base" }: { value?: number; className?: string }) {
  const pct = (Math.max(0, Math.min(5, value)) / 5) * 100;
  return (
    <span className={`relative inline-block leading-none ${className}`} role="img" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      <span className="text-stone-300" aria-hidden="true">★★★★★</span>
      <span className="absolute left-0 top-0 overflow-hidden whitespace-nowrap text-amber-500" style={{ width: `${pct}%` }} aria-hidden="true">★★★★★</span>
    </span>
  );
}
