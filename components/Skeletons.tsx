/** Placeholder shapes shown instantly while a page loads, so a click never looks ignored. Server components, no JS. */
const bar = "rounded-lg bg-ink/[0.06]";

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <div className={`aspect-square w-full rounded-2xl ${bar.replace("rounded-lg ", "")}`} />
          <div className={`mt-4 h-4 w-3/4 ${bar}`} />
          <div className={`mt-2 h-4 w-1/3 ${bar}`} />
        </li>
      ))}
    </ul>
  );
}

/** Listing pages: shop, category, age, skill, collections, search. */
export function ListingSkeleton({ label = "Loading toys" }: { label?: string }) {
  return (
    <div className="container-x animate-pulse py-8 sm:py-10" role="status" aria-live="polite" aria-label={label}>
      <div className={`h-3 w-32 ${bar}`} />
      <div className={`mt-5 h-9 w-72 max-w-full ${bar}`} />
      <div className={`mt-3 h-4 w-96 max-w-full ${bar}`} />
      <div className="mt-8 flex gap-2">
        {Array.from({ length: 4 }, (_, i) => <div key={i} className={`h-10 w-28 rounded-full ${bar}`} />)}
      </div>
      <div className="mt-8"><ProductGridSkeleton /></div>
      <span className="sr-only">{label}…</span>
    </div>
  );
}
