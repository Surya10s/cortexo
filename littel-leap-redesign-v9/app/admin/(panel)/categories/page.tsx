import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { optimizeImage } from "@/lib/image";
import ConfirmButton from "@/components/admin/ConfirmButton";
import ActionForm, { SubmitButton } from "@/components/admin/form";
import { Badge, Flash, PageHeader, btnPrimary, btnSmall, tableWrap, tdCls, thCls } from "@/components/admin/ui";
import { deleteCategory } from "../../actions";
import ClickableRow from "@/components/admin/ClickableRow";

export const dynamic = "force-dynamic";
export const metadata = { title: "Categories" };

export default async function AdminCategories({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireAdmin();
  const { ok, error } = await searchParams;
  const cats = await prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHeader title="Categories" subtitle="Group your products so customers can browse them." action={<Link href="/admin/categories/new" className={btnPrimary}>+ Add category</Link>} />
      <Flash ok={ok} error={error} />
      <div className={tableWrap}>
        <table className="w-full text-sm">
          <thead className="border-b bg-canvas"><tr><th className={thCls}>Category</th><th className={thCls}>Products</th><th className={thCls}>Order</th><th className={thCls}>Status</th><th className={thCls}>Actions</th></tr></thead>
          <tbody className="divide-y">
            {cats.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-muted">No categories yet. Add your first one.</td></tr>}
            {cats.map((c) => (
              <ClickableRow key={c.id} href={`/admin/categories/${c.id}`}>
                <td className={tdCls}>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-surface-alt">
                      {c.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={optimizeImage(c.image, 100)} alt="" className="h-full w-full object-cover" />
                      ) : null}
                    </div>
                    <div><Link href={`/admin/categories/${c.id}`} className="font-medium hover:underline">{c.name}</Link><p className="text-xs text-muted">/{c.slug}</p></div>
                  </div>
                </td>
                <td className={tdCls}>{c._count.products}</td>
                <td className={tdCls}>{c.sortOrder}</td>
                <td className={tdCls}><Badge tone={c.isActive ? "green" : "gray"}>{c.isActive ? "Active" : "Hidden"}</Badge></td>
                <td className={tdCls}>
                  <div className="flex gap-1.5">
                    <Link href={`/admin/categories/${c.id}`} className={btnSmall}>Edit</Link>
                    <ActionForm action={deleteCategory}><input type="hidden" name="id" value={c.id} />
                      <ConfirmButton title="Delete category?" message={`Delete "${c.name}"? Its ${c._count.products} products will become uncategorised.`} className={`${btnSmall} inline-flex items-center gap-1.5 text-danger`}>Delete</ConfirmButton></ActionForm>
                  </div>
                </td>
              </ClickableRow>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
