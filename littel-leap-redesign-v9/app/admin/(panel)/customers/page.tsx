import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PAID_STATUSES, formatINR } from "@/lib/constants";
import { PageHeader, tableWrap, tdCls, thCls } from "@/components/admin/ui";
import ClickableRow from "@/components/admin/ClickableRow";

export const dynamic = "force-dynamic";
export const metadata = { title: "Customers" };

/** Customers are guests, so they are derived from orders (grouped by email). */
export default async function AdminCustomers() {
  await requireAdmin();
  const orders = await prisma.order.findMany({ select: { email: true, customerName: true, phone: true, total: true, status: true, createdAt: true }, orderBy: { createdAt: "desc" }, take: 5000 });
  const map = new Map<string, { email: string; name: string; phone: string; orders: number; paidOrders: number; spent: number; last: Date }>();
  for (const o of orders) {
    const key = o.email.trim().toLowerCase();
    const c = map.get(key) ?? { email: key, name: o.customerName, phone: o.phone, orders: 0, paidOrders: 0, spent: 0, last: o.createdAt };
    c.orders++;
    if ((PAID_STATUSES as readonly string[]).includes(o.status)) { c.paidOrders++; c.spent += o.total; }
    map.set(key, c);
  }
  const rows = [...map.values()].sort((a, b) => b.spent - a.spent);
  return (
    <>
      <PageHeader title="Customers" subtitle={`${rows.length} customers. Spend counts paid orders only.`} />
      <div className={tableWrap}>
        <table className="w-full text-sm">
          <thead className="border-b bg-canvas"><tr><th className={thCls}>Customer</th><th className={thCls}>Orders</th><th className={thCls}>Paid orders</th><th className={thCls}>Total spent</th><th className={thCls}>Last order</th></tr></thead>
          <tbody className="divide-y">
            {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-muted">No customers yet.</td></tr>}
            {rows.map((c) => (
              <ClickableRow key={c.email} href={`/admin/orders?q=${encodeURIComponent(c.email)}`}>
                <td className={tdCls}><p className="font-medium">{c.name}</p><p className="text-xs text-muted">{c.email} · {c.phone}</p></td>
                <td className={tdCls}>{c.orders}</td><td className={tdCls}>{c.paidOrders}</td><td className={tdCls}>{formatINR(c.spent)}</td>
                <td className={tdCls}>{c.last.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" })}</td>
              </ClickableRow>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
