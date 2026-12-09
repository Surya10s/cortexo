export default function Loading() {
  return (
    <div className="min-h-[70vh] animate-pulse space-y-6 py-2" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-1/3 rounded bg-line" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i}><div className="aspect-[4/5] rounded-xl bg-line" /><div className="mt-3 h-3 w-3/4 rounded bg-line" /><div className="mt-2 h-3 w-1/3 rounded bg-line" /></div>
        ))}
      </div>
    </div>
  );
}
