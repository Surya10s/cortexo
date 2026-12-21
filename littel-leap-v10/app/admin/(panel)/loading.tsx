// Shown instantly when you open any admin page, while its data loads.
export default function Loading() {
  const bar = "rounded bg-ink/[0.07]";
  return (
    <div className="animate-pulse" role="status" aria-live="polite" aria-label="Loading">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div><div className={`h-7 w-44 ${bar}`} /><div className={`mt-2 h-4 w-28 ${bar}`} /></div>
        <div className={`h-10 w-32 rounded-lg ${bar}`} />
      </div>
      <div className="mb-4 flex gap-2">{Array.from({ length: 5 }, (_, i) => <div key={i} className={`h-9 w-20 rounded-lg ${bar}`} />)}</div>
      <div className="overflow-hidden rounded-xl border border-ink/[0.07] bg-surface">
        <div className="h-11 border-b border-ink/[0.07] bg-canvas" />
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 border-b border-ink/[0.05] px-4 py-4 last:border-0">
            <div className={`h-10 w-10 shrink-0 rounded-lg ${bar}`} />
            <div className="flex-1 space-y-2"><div className={`h-4 w-1/3 ${bar}`} /><div className={`h-3 w-1/4 ${bar}`} /></div>
            <div className={`hidden h-4 w-20 sm:block ${bar}`} />
            <div className={`h-6 w-16 rounded-full ${bar}`} />
          </div>
        ))}
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
