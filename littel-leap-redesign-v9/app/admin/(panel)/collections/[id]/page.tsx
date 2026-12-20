import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CollectionForm from "@/components/admin/CollectionForm";
import ConfirmButton from "@/components/admin/ConfirmButton";
import ActionForm from "@/components/admin/form";
import { Card, Flash, PageHeader, btnDanger } from "@/components/admin/ui";
import { deleteCollection } from "../../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit collection" };

export default async function EditCollection({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; ok?: string }> }) {
  await requireAdmin();
  const [{ id }, { error, ok }] = await Promise.all([params, searchParams]);
  const [c, products] = await Promise.all([
    prisma.collection.findUnique({ where: { id }, include: { products: { select: { productId: true } } } }),
    prisma.product.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, isActive: true } }),
  ]);
  if (!c) notFound();
  return (
    <>
      <Link href="/admin/collections" className="text-sm text-muted hover:underline">&larr; Collections</Link>
      <div className="mt-2"><PageHeader title={c.name} subtitle={`${c.products.length} products`} /></div>
      <Flash ok={ok} error={error} />
      <CollectionForm collection={c} products={products.map((p) => ({ id: p.id, name: p.name, active: p.isActive }))} selected={c.products.map((p) => p.productId)} />
      <Card title="Delete collection" className="mt-8 max-w-2xl">
        <ActionForm action={deleteCollection} className="flex items-center justify-between gap-4">
          <p className="text-sm text-ink-soft">The products themselves are not deleted.</p>
          <input type="hidden" name="id" value={c.id} />
          <ConfirmButton title="Delete collection?" message={`Delete "${c.name}"?`} className={btnDanger}>Delete</ConfirmButton>
        </ActionForm>
      </Card>
    </>
  );
}
