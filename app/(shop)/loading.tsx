export default function Loading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-1/3 rounded bg-stone-200" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i}><div className="aspect-[4/5] rounded-xl bg-stone-200" /><div className="mt-3 h-3 w-3/4 rounded bg-stone-200" /><div className="mt-2 h-3 w-1/3 rounded bg-stone-200" /></div>
        ))}
      </div>
    </div>
  );
}
