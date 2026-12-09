import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import CategoryForm from "@/components/admin/CategoryForm";
import { Flash, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Add category" };

export default async function NewCategory({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  return (
    <>
      <Link href="/admin/categories" className="text-sm text-stone-500 hover:underline">&larr; Categories</Link>
      <div className="mt-2"><PageHeader title="Add category" /></div>
      <Flash error={error} />
      <CategoryForm />
    </>
  );
}
