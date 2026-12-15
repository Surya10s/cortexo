import Link from "next/link";
import type { OrderStatus, Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/constants";
import { Badge, Flash, OrderStatusBadge, PageHeader, Pagination, btnGhost, btnPrimary, inputCls, tableWrap, tdCls, thCls } from "@/components/admin/ui";
import ClickableRow from "@/components/admin/ClickableRow";
import { refundedSoFar } from "@/lib/refundLogic";

export const dynamic = "force-dynamic";
export const metadata = { title: "Orders" };
const STATUSES: OrderStatus[] = ["PENDING", "PAID", "FAILED", "SHIPPED", "DELIVERED", "CANCELLED"];
const PER_PAGE = 20;

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string; ok?: string; error?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const filter = STATUSES.find((s) => s === sp.status);
  const term = (sp.q ?? "").trim().slice(0, 80);
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const where: Prisma.OrderWhereInput = {};
  if (filter) where.status = filter;
  if (term) {
    const n = parseInt(term.replace("#", ""), 10);
    where.OR = [
      { customerName: { contains: term, mode: "insensitive" } },
      { email: { contains: term, mode: "insensitive" } },
      { phone: { contains: term } },
      ...(Number.isInteger(n) && n > 0 && n < 2_000_000_000 ? [{ orderNumber: n }] : []),
    ];
  }
  const [orders, total] = await Promise.all([
    prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE, include: { refunds: { select: { amount: true, status: true } } } }),
    prisma.order.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const qs = (p: number, st = filter) => {
    const u = new URLSearchParams();
    if (st) u.set("status", st);
    if (term) u.set("q", term);
    if (p > 1) u.set("page", String(p));
    const s = u.toString();
    return s ? `?${s}` : "";
  };

  return (
    <>
      <PageHeader title="Orders" subtitle={`${total} ${total === 1 ? "order" : "orders"}`}
        action={<a href={`/admin/orders/export${filter ? `?status=${filter}` : ""}`} className={btnGhost}>Export CSV</a>} />
      <Flash ok={sp.ok} error={sp.error} />

      <div className="mb-3 flex flex-wrap gap-2 text-sm">
        {[undefined, ...STATUSES].map((s) => (
          <Link key={s ?? "all"} href={`/admin/orders${qs(1, s)}`} className={filter === s ? btnPrimary : btnGhost}>{s ?? "All"}</Link>
        ))}
      </div>
      <form className="mb-4 flex gap-2" role="search">
        {filter && <input type="hidden" name="status" value={filter} />}
        <label className="sr-only" htmlFor="oq">Search orders</label>
        <input id="oq" name="q" defaultValue={term} placeholder="Order #, name, email or phone" className={`${inputCls} max-w-sm`} />
        <button className={btnPrimary}>Search</button>
      </form>

      <div className={tableWrap}>
        <table className="w-full text-sm">
          <thead className="border-b bg-canvas"><tr><th className={thCls}>Order</th><th className={thCls}>Date</th><th className={thCls}>Customer</th><th className={thCls}>Total</th><th className={thCls}>Status</th></tr></thead>
          <tbody className="divide-y">
            {orders.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-muted">No orders found.</td></tr>}
            {orders.map((o) => (
              <ClickableRow key={o.id} href={`/admin/orders/${o.id}`}>
                <td className={`${tdCls} font-semibold`}><Link href={`/admin/orders/${o.id}`} className="underline">#{o.orderNumber}</Link></td>
                <td className={`${tdCls} whitespace-nowrap text-ink-soft`}>{o.createdAt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</td>
                <td className={tdCls}>{o.customerName}<span className="block text-xs text-muted">{o.email}</span></td>
                <td className={`${tdCls} whitespace-nowrap`}>{formatINR(o.total)}</td>
                <td className={tdCls}><div className="flex flex-wrap gap-1"><OrderStatusBadge status={o.status} />{o.stockShort && <Badge tone="red">stock short</Badge>}{o.refundDue && <Badge tone="red">refund due</Badge>}{(() => { const r = refundedSoFar(o.refunds); return r <= 0 ? null : <Badge tone="gray">{r >= o.total ? "refunded" : `refunded ${formatINR(r)}`}</Badge>; })()}</div></td>
              </ClickableRow>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={pages} hrefFor={(p) => `/admin/orders${qs(p)}`} />
    </>
  );
}
