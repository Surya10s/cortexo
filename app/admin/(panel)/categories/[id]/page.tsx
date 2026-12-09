import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CategoryForm from "@/components/admin/CategoryForm";
import ConfirmButton from "@/components/admin/ConfirmButton";
import ActionForm, { SubmitButton } from "@/components/admin/form";
import { Card, Flash, PageHeader, btnDanger } from "@/components/admin/ui";
import { deleteCategory } from "../../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit category" };

export default async function EditCategory({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; ok?: string }> }) {
  await requireAdmin();
  const [{ id }, { error, ok }] = await Promise.all([params, searchParams]);
  const c = await prisma.category.findUnique({ where: { id }, include: { _count: { select: { products: true } } } });
  if (!c) notFound();
  return (
    <>
      <Link href="/admin/categories" className="text-sm text-stone-500 hover:underline">&larr; Categories</Link>
      <div className="mt-2"><PageHeader title={c.name} subtitle={`${c._count.products} products`} /></div>
      <Flash ok={ok} error={error} />
      <CategoryForm category={c} />
      <Card title="Delete category" className="mt-8 max-w-2xl">
        <ActionForm action={deleteCategory} className="flex items-center justify-between gap-4">
          <input type="hidden" name="navigate" value="list" />
          <p className="text-sm text-stone-600">Its products are kept and become uncategorised.</p>
          <input type="hidden" name="id" value={c.id} />
          <ConfirmButton title="Delete category?" message={`Delete "${c.name}"? Its products will become uncategorised.`} className={btnDanger}>Delete</ConfirmButton>
        </ActionForm>
      </Card>
    </>
  );
}
