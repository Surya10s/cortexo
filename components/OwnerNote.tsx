/** A reminder only you see: shown on your computer and on preview deployments, never on the live shop (see next.config.mjs). */
export default function OwnerNote({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  if (!process.env.NEXT_PUBLIC_OWNER_NOTES) return null;
  return <p className={`rounded-xl border-2 border-dashed border-warning bg-warning-soft px-4 py-3 text-sm font-medium text-ink ${className}`}><b>To add:</b> {children}</p>;
}
