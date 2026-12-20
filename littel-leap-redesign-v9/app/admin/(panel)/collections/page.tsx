import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge, Flash, PageHeader, btnPrimary, btnSmall, tableWrap, tdCls, thCls } from "@/components/admin/ui";
import ClickableRow from "@/components/admin/ClickableRow";

export const dynamic = "force-dynamic";
export const metadata = { title: "Collections" };

export default async function AdminCollections({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireAdmin();
  const { ok, error } = await searchParams;
  const rows = await prisma.collection.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHeader title="Collections" subtitle="Curated groups such as gift guides and themes. They appear on the shop and (optionally) the homepage." action={<Link href="/admin/collections/new" className={btnPrimary}>+ Add collection</Link>} />
      <Flash ok={ok} error={error} />
      <div className={tableWrap}>
        <table className="w-full text-sm">
          <thead className="border-b bg-canvas"><tr><th className={thCls}>Collection</th><th className={thCls}>Products</th><th className={thCls}>Home</th><th className={thCls}>Status</th><th className={thCls}></th></tr></thead>
          <tbody className="divide-y">
            {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-muted">No collections yet.</td></tr>}
            {rows.map((c) => (
              <ClickableRow key={c.id} href={`/admin/collections/${c.id}`}>
                <td className={tdCls}><Link href={`/admin/collections/${c.id}`} className="font-medium hover:underline">{c.name}</Link><p className="text-xs text-muted">/collections/{c.slug}</p></td>
                <td className={tdCls}>{c._count.products}</td>
                <td className={tdCls}>{c.showOnHome ? <Badge tone="green">On homepage</Badge> : "—"}</td>
                <td className={tdCls}><Badge tone={c.isActive ? "green" : "gray"}>{c.isActive ? "Active" : "Hidden"}</Badge></td>
                <td className={tdCls}><Link href={`/admin/collections/${c.id}`} className={btnSmall}>Edit</Link></td>
              </ClickableRow>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
