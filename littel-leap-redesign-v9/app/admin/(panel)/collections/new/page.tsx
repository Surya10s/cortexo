import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CollectionForm from "@/components/admin/CollectionForm";
import { Flash, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Add collection" };

export default async function NewCollection({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  const products = await prisma.product.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, isActive: true } });
  return (
    <>
      <Link href="/admin/collections" className="text-sm text-muted hover:underline">&larr; Collections</Link>
      <div className="mt-2"><PageHeader title="Add collection" /></div>
      <Flash error={error} />
      <CollectionForm products={products.map((p) => ({ id: p.id, name: p.name, active: p.isActive }))} selected={[]} />
    </>
  );
}
