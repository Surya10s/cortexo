import Link from "next/link";
import { Suspense } from "react";
import { FlashToast } from "./form";

export { Field } from "./form";

export { inputCls, btnPrimary, btnGhost, btnDanger, btnSmall } from "./styles";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/** ?ok= / ?error= from redirecting server actions are shown as a toast (see form.tsx), never a browser popup. */
export function Flash({ ok, error }: { ok?: string; error?: string }) {
  return <Suspense fallback={null}><FlashToast ok={ok} error={error} /></Suspense>;
}

export function Card({ title, description, children, className = "" }: { title?: string; description?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-line bg-surface p-5 shadow-sm ${className}`}>
      {title && (
        <header className="mb-4">
          <h2 className="font-semibold">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
        </header>
      )}
      {children}
    </section>
  );
}

export function Pagination({ page, pages, hrefFor }: { page: number; pages: number; hrefFor: (p: number) => string }) {
  if (pages <= 1) return null;
  const link = "rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-sm hover:bg-surface-alt";
  const off = "rounded-lg border border-line px-3 py-1.5 text-sm text-subtle";
  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between text-sm">
      {page > 1 ? <Link href={hrefFor(page - 1)} className={link}>&larr; Previous</Link> : <span className={off}>&larr; Previous</span>}
      <span className="text-ink-soft">Page {page} of {pages}</span>
      {page < pages ? <Link href={hrefFor(page + 1)} className={link}>Next &rarr;</Link> : <span className={off}>Next &rarr;</span>}
    </nav>
  );
}

export function Badge({ children, tone = "gray" }: { children: React.ReactNode; tone?: "gray" | "green" | "amber" | "red" | "black" }) {
  const t = { gray: "bg-surface-alt text-ink-soft", green: "bg-success-soft text-success", amber: "bg-warning-soft text-amber-800", red: "bg-danger-soft text-danger", black: "bg-primary text-on-primary" }[tone];
  return <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${t}`}>{children}</span>;
}

export const tableWrap = "overflow-x-auto rounded-xl border border-line bg-surface shadow-sm";
export const thCls = "whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted";
export const tdCls = "px-4 py-3 align-middle";

const ORDER_TONE: Record<string, "gray" | "green" | "amber" | "red" | "black"> = {
  PENDING: "amber", PAID: "green", FAILED: "red", SHIPPED: "black", DELIVERED: "green", CANCELLED: "gray",
};
export function OrderStatusBadge({ status }: { status: string }) {
  return <Badge tone={ORDER_TONE[status] ?? "gray"}>{status}</Badge>;
}
