/** Centered spinner with padding, so a loading screen never collapses and pulls the footer up. */
export default function PageLoader({ label = "Loading..." }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <span className="h-9 w-9 animate-spin rounded-full border-4 border-line border-t-primary" />
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}
