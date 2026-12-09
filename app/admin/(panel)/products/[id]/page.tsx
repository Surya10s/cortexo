import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ProductForm from "@/components/admin/ProductForm";
import ConfirmButton from "@/components/admin/ConfirmButton";
import ActionForm, { SubmitButton } from "@/components/admin/form";
import { Card, Flash, PageHeader, btnDanger } from "@/components/admin/ui";
import { deleteProduct } from "../../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit product" };

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; ok?: string }> }) {
  await requireAdmin();
  const [{ id }, { error, ok }] = await Promise.all([params, searchParams]);
  const [product, categories, orderCount] = await Promise.all([
    prisma.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" } } } }),
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
    prisma.orderItem.count({ where: { productId: id } }),
  ]);
  if (!product) notFound();

  return (
    <>
      <Link href="/admin/products" className="text-sm text-stone-500 hover:underline">&larr; Products</Link>
      <div className="mt-2">
        <PageHeader title={product.name} subtitle={product.isActive ? "Visible in the shop" : "Hidden from the shop"}
          action={product.isActive ? <Link href={`/products/${product.slug}`} target="_blank" className="text-sm underline">View in store &#8599;</Link> : undefined} />
      </div>
      <Flash ok={ok} error={error} />
      <ProductForm product={product} categories={categories} />

      <Card title="Delete product" className="mt-8 max-w-xl">
        {orderCount > 0 ? (
          <p className="text-sm text-stone-600">This product appears in {orderCount} order{orderCount > 1 ? "s" : ""}, so it can&apos;t be deleted. Untick <b>Active</b> to hide it from the shop instead.</p>
        ) : (
          <ActionForm action={deleteProduct} className="flex items-center justify-between gap-4">
            <input type="hidden" name="navigate" value="list" />
            <p className="text-sm text-stone-600">Permanently removes the product and its images.</p>
            <input type="hidden" name="id" value={product.id} />
            <ConfirmButton title="Delete product?" message={`Delete "${product.name}" and its images? This cannot be undone.`} className={btnDanger}>Delete</ConfirmButton>
          </ActionForm>
        )}
      </Card>
    </>
  );
}
