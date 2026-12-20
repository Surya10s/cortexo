import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/constants";
import { optimizeImage } from "@/lib/image";
import ConfirmButton from "@/components/admin/ConfirmButton";
import ActionForm, { SubmitButton } from "@/components/admin/form";
import { Badge, Flash, PageHeader, Pagination, btnGhost, btnPrimary, btnSmall, inputCls, tableWrap, tdCls, thCls } from "@/components/admin/ui";
import { contentCompleteness } from "@/lib/productContent";
import { deleteProduct, duplicateProduct, setProductFlag, updateStock } from "../../actions";
import ClickableRow from "@/components/admin/ClickableRow";

export const dynamic = "force-dynamic";
export const metadata = { title: "Products" };
const PER_PAGE = 15;

type SP = { q?: string; category?: string; status?: string; page?: string; ok?: string; error?: string };

export default async function AdminProducts({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const status = ["active", "hidden", "low", "out"].includes(sp.status ?? "") ? sp.status! : "";
  const category = sp.category ?? "";
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const where: Prisma.ProductWhereInput = {};
  if (q) where.OR = [{ name: { contains: q, mode: "insensitive" } }, { sku: { contains: q, mode: "insensitive" } }, { brand: { contains: q, mode: "insensitive" } }];
  if (category) where.categoryId = category === "none" ? null : category;
  if (status === "active") where.isActive = true;
  if (status === "hidden") where.isActive = false;
  if (status === "low") where.stock = { gt: 0, lte: 5 };
  if (status === "out") where.stock = 0;

  const [products, total, categories] = await Promise.all([
    prisma.product.findMany({ where, include: { category: { select: { name: true } } }, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    prisma.product.count({ where }),
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const hrefFor = (p: number) => {
    const u = new URLSearchParams();
    if (q) u.set("q", q); if (category) u.set("category", category); if (status) u.set("status", status); if (p > 1) u.set("page", String(p));
    const qs = u.toString();
    return qs ? `/admin/products?${qs}` : "/admin/products";
  };

  return (
    <>
      <PageHeader title="Products" subtitle={`${total} ${total === 1 ? "product" : "products"}`} action={<Link href="/admin/products/new" className={btnPrimary}>+ Add product</Link>} />
      <Flash ok={sp.ok} error={sp.error} />

      <form className="mb-4 flex flex-wrap items-end gap-3" role="search">
        <label className="text-sm"><span className="mb-1 block font-medium">Search</span><input name="q" defaultValue={q} placeholder="Name, SKU or brand" className={`${inputCls} w-56`} /></label>
        <label className="text-sm"><span className="mb-1 block font-medium">Category</span>
          <select name="category" defaultValue={category} className={`${inputCls} w-44`}>
            <option value="">All</option><option value="none">No category</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select></label>
        <label className="text-sm"><span className="mb-1 block font-medium">Status</span>
          <select name="status" defaultValue={status} className={`${inputCls} w-40`}>
            <option value="">All</option><option value="active">Active</option><option value="hidden">Hidden</option><option value="low">Low stock</option><option value="out">Out of stock</option>
          </select></label>
        <button className={btnPrimary}>Filter</button>
        {(q || category || status) && <Link href="/admin/products" className={btnGhost}>Clear</Link>}
      </form>

      <div className={tableWrap}>
        <table className="w-full text-sm">
          <thead className="border-b bg-canvas">
            <tr><th className={thCls}>Product</th><th className={thCls}>Price</th><th className={thCls}>Stock</th><th className={thCls}>Learning content</th><th className={thCls}>Status</th><th className={thCls}>Actions</th></tr>
          </thead>
          <tbody className="divide-y">
            {products.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-muted">No products found.</td></tr>}
            {products.map((p) => (
              <ClickableRow key={p.id} href={`/admin/products/${p.id}`}>
                <td className={tdCls}>
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-alt">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={optimizeImage(p.image, 120)} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <Link href={`/admin/products/${p.id}`} className="block max-w-[16rem] truncate font-medium hover:underline">{p.name}</Link>
                      <p className="text-xs text-muted">{p.category?.name ?? "No category"}{p.sku ? ` · ${p.sku}` : ""}</p>
                    </div>
                  </div>
                </td>
                <td className={`${tdCls} whitespace-nowrap`}>{formatINR(p.price)}{p.mrp ? <span className="block text-xs text-subtle line-through">{formatINR(p.mrp)}</span> : null}</td>
                <td className={tdCls}>
                  <ActionForm action={updateStock} className="flex items-center gap-1.5">
                    <input type="hidden" name="id" value={p.id} />
                    <input type="hidden" name="stockLoaded" value={p.stock} />
                    <input name="stock" type="number" min="0" defaultValue={p.stock} aria-label={`Stock for ${p.name}`}
                      className={`w-20 rounded-md border px-2 py-1 text-sm ${p.stock === 0 ? "border-danger/30 text-danger" : p.stock <= 5 ? "border-amber-300" : "border-line-strong"}`} />
                    <SubmitButton className={btnSmall} pendingText="Saving">Save</SubmitButton>
                  </ActionForm>
                </td>
                <td className={tdCls}>
                  {(() => { const c = contentCompleteness(p); return (
                    <span title={c.missing.length ? `Missing: ${c.missing.join(", ")}` : "Complete"} className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${c.done === c.total ? "bg-success-soft text-success" : c.done >= 5 ? "bg-warning-soft text-ink" : "bg-danger-soft text-danger"}`}>{c.done}/{c.total}</span>
                  ); })()}
                </td>
                <td className={tdCls}>
                  <div className="flex flex-wrap gap-1">
                    <Badge tone={p.isActive ? "green" : "gray"}>{p.isActive ? "Active" : "Hidden"}</Badge>
                    {p.isFeatured && <Badge tone="black">Featured</Badge>}
                  </div>
                </td>
                <td className={tdCls}>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link href={`/admin/products/${p.id}`} className={btnSmall}>Edit</Link>
                    <ActionForm action={setProductFlag}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="isActive" /><input type="hidden" name="value" value={String(!p.isActive)} /><SubmitButton className={btnSmall}>{p.isActive ? "Hide" : "Show"}</SubmitButton></ActionForm>
                    <ActionForm action={setProductFlag}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="isFeatured" /><input type="hidden" name="value" value={String(!p.isFeatured)} /><SubmitButton className={btnSmall}>{p.isFeatured ? "Unfeature" : "Feature"}</SubmitButton></ActionForm>
                    <ActionForm action={duplicateProduct}><input type="hidden" name="id" value={p.id} /><SubmitButton className={btnSmall} pendingText="Copying">Duplicate</SubmitButton></ActionForm>
                    <ActionForm action={deleteProduct}><input type="hidden" name="id" value={p.id} /><ConfirmButton title="Delete product?" message={`Delete "${p.name}" and its images? This cannot be undone.`} className={`${btnSmall} inline-flex items-center gap-1.5 text-danger`}>Delete</ConfirmButton></ActionForm>
                  </div>
                </td>
              </ClickableRow>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={pages} hrefFor={hrefFor} />
    </>
  );
}
