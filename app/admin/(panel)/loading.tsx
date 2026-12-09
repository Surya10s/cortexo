export default function Loading() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-48 rounded bg-stone-200" />
      <div className="h-64 rounded-xl bg-stone-200" />
    </div>
  );
}
