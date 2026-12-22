import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { launchTodo } from "@/lib/launchTodo";
import { maintenanceInBackground } from "@/lib/maintenance";
import { formatINR } from "@/lib/constants";
import { Card, OrderStatusBadge, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };
const PAID = ["PAID", "SHIPPED", "DELIVERED"] as const;
const IST = 5.5 * 3600e3;
const dayKey = (d: Date) => new Date(d.getTime() + IST).toISOString().slice(0, 10);

export default async function Dashboard() {
  await requireAdmin();
  maintenanceInBackground(); // email retries and missed payments, at most every 3 minutes
  const now = Date.now();
  const keys = Array.from({ length: 14 }, (_, i) => dayKey(new Date(now - (13 - i) * 86400e3)));
  const since = new Date(`${keys[0]}T00:00:00+05:30`);
  const month = new Date(now - 30 * 86400e3);

  const [recentPaid, rev30, revAll, toShip, shortOrders, lowStock, outCount, recent, reviewAgg, productCount, todo] = await Promise.all([
    prisma.order.findMany({ where: { status: { in: [...PAID] }, createdAt: { gte: since } }, select: { createdAt: true, total: true } }),
    prisma.order.aggregate({ where: { status: { in: [...PAID] }, createdAt: { gte: month } }, _sum: { total: true }, _count: true }),
    prisma.order.aggregate({ where: { status: { in: [...PAID] } }, _sum: { total: true }, _count: true }),
    prisma.order.count({ where: { status: "PAID" } }),
    prisma.order.count({ where: { OR: [{ stockShort: true, status: "PAID" }, { refundDue: true }] } }),
    prisma.product.findMany({ where: { isActive: true, stock: { gt: 0, lte: 5 } }, orderBy: { stock: "asc" }, take: 6, select: { id: true, name: true, stock: true } }),
    prisma.product.count({ where: { isActive: true, stock: 0 } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.review.aggregate({ _count: true, _avg: { rating: true } }),
    prisma.product.count(),
    launchTodo(),
  ]);

  const perDay = new Map(keys.map((k) => [k, { total: 0, count: 0 }]));
  for (const o of recentPaid) {
    const b = perDay.get(dayKey(o.createdAt));
    if (b) { b.total += o.total; b.count += 1; }
  }
  const series = keys.map((k) => ({ key: k, ...perDay.get(k)! }));
  const max = Math.max(1, ...series.map((s) => s.total));

  const stat = "rounded-xl border border-line bg-surface p-5 shadow-sm";
  return (
    <>
      <PageHeader title="Dashboard" subtitle="How your store is doing." />

      {(toShip > 0 || shortOrders > 0 || outCount > 0) && (
        <div className="mb-6 flex flex-wrap gap-3 text-sm">
          {toShip > 0 && <Link href="/admin/orders?status=PAID" className="rounded-lg bg-primary px-4 py-2 font-medium text-white">{toShip} order{toShip > 1 ? "s" : ""} waiting to ship</Link>}
          {shortOrders > 0 && <Link href="/admin/orders" className="rounded-lg bg-danger px-4 py-2 font-medium text-white">{shortOrders} order{shortOrders > 1 ? "s" : ""} need a refund or restock</Link>}
          {outCount > 0 && <Link href="/admin/products?status=out" className="rounded-lg bg-warning px-4 py-2 font-medium text-ink">{outCount} product{outCount > 1 ? "s" : ""} out of stock</Link>}
        </div>
      )}

      {todo.length > 0 && (
        <Card title="Only you can finish these" description="Worked out from your live products and settings. Shoppers do not see this list." className="mb-6">
          <ul className="divide-y divide-line text-sm">
            {todo.map((t) => (
              <li key={t.text} className="py-3 first:pt-0 last:pb-0">
                {t.items ? (
                  <details>
                    <summary className="cursor-pointer font-medium">{t.urgent && <span className="mr-2 rounded bg-danger px-1.5 py-0.5 text-xs text-white">First</span>}{t.text} <span className="text-muted">({t.items.length})</span></summary>
                    <ul className="mt-2 grid gap-1 sm:grid-cols-2">{t.items.map((p) => <li key={p.id}><Link href={`/admin/products/${p.id}`} className="text-primary underline underline-offset-2">{p.name}</Link></li>)}</ul>
                  </details>
                ) : <p className="font-medium">{t.urgent && <span className="mr-2 rounded bg-danger px-1.5 py-0.5 text-xs text-white">First</span>}{t.text}</p>}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={stat}><p className="text-sm text-muted">Revenue, last 30 days</p><p className="mt-1 text-2xl font-semibold">{formatINR(rev30._sum.total ?? 0)}</p><p className="text-xs text-muted">{rev30._count} paid orders</p></div>
        <div className={stat}><p className="text-sm text-muted">Revenue, all time</p><p className="mt-1 text-2xl font-semibold">{formatINR(revAll._sum.total ?? 0)}</p><p className="text-xs text-muted">{revAll._count} paid orders</p></div>
        <Link href="/admin/products" className={`${stat} hover:border-primary`}><p className="text-sm text-muted">Products</p><p className="mt-1 text-2xl font-semibold">{productCount}</p><p className="text-xs text-muted">{lowStock.length} running low</p></Link>
        <Link href="/admin/reviews" className={`${stat} hover:border-primary`}><p className="text-sm text-muted">Reviews</p><p className="mt-1 text-2xl font-semibold">{reviewAgg._count}</p><p className="text-xs text-muted">average {reviewAgg._avg.rating ? reviewAgg._avg.rating.toFixed(1) : "-"} / 5</p></Link>
      </div>

      <Card title="Sales, last 14 days" className="mt-6">
        <ul className="flex h-40 items-end gap-1.5 sm:gap-2" aria-label="Daily sales for the last 14 days">
          {series.map((s) => (
            <li key={s.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${s.key}: ${formatINR(s.total)} from ${s.count} orders`}>
              <span className="sr-only">{s.key}: {formatINR(s.total)}, {s.count} orders</span>
              <span className="w-full rounded-t bg-primary" style={{ height: `${Math.max(s.total ? 4 : 1, (s.total / max) * 100)}%`, opacity: s.total ? 1 : 0.15 }} aria-hidden="true" />
              <span className="text-[10px] text-muted" aria-hidden="true">{s.key.slice(8)}</span>
            </li>
          ))}
        </ul>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Recent orders">
          {recent.length === 0 ? <p className="text-sm text-muted">No orders yet.</p> : (
            <ul className="divide-y text-sm">
              {recent.map((o) => (
                <li key={o.id} className="relative -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 hover:bg-canvas">
                  <Link href={`/admin/orders/${o.id}`} className="min-w-0 truncate font-medium after:absolute after:inset-0 after:content-['']">#{o.orderNumber} {o.customerName}</Link>
                  <span className="flex shrink-0 items-center gap-2"><span className="text-ink-soft">{formatINR(o.total)}</span><OrderStatusBadge status={o.status} /></span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Low stock">
          {lowStock.length === 0 ? <p className="text-sm text-muted">Nothing running low.</p> : (
            <ul className="divide-y text-sm">
              {lowStock.map((p) => (
                <li key={p.id} className="relative -mx-2 flex justify-between gap-3 rounded-lg px-2 py-2.5 hover:bg-canvas">
                  <Link href={`/admin/products/${p.id}`} className="min-w-0 truncate font-medium after:absolute after:inset-0 after:content-['']">{p.name}</Link>
                  <span className="shrink-0 text-amber-700">{p.stock} left</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
