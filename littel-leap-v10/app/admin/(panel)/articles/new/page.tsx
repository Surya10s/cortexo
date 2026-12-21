import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import ArticleForm from "@/components/admin/ArticleForm";
import { Flash, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Add article" };

export default async function NewArticle({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  return (<><Link href="/admin/articles" className="text-sm text-muted hover:underline">&larr; Learning hub</Link><div className="mt-2"><PageHeader title="Add article" /></div><Flash error={error} /><ArticleForm /></>);
}
