import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ArticleForm from "@/components/admin/ArticleForm";
import ConfirmButton from "@/components/admin/ConfirmButton";
import ActionForm from "@/components/admin/form";
import { Card, Flash, PageHeader, btnDanger } from "@/components/admin/ui";
import { deleteArticle } from "../../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit article" };

export default async function EditArticle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; ok?: string }> }) {
  await requireAdmin();
  const [{ id }, { error, ok }] = await Promise.all([params, searchParams]);
  const a = await prisma.article.findUnique({ where: { id } });
  if (!a) notFound();
  return (
    <>
      <Link href="/admin/articles" className="text-sm text-muted hover:underline">&larr; Learning hub</Link>
      <div className="mt-2"><PageHeader title={a.title} subtitle={a.isPublished ? "Published" : "Draft"} /></div>
      <Flash ok={ok} error={error} />
      <ArticleForm article={a} />
      <Card title="Delete article" className="mt-8 max-w-2xl">
        <ActionForm action={deleteArticle} className="flex items-center justify-between gap-4">
          <p className="text-sm text-ink-soft">This cannot be undone.</p><input type="hidden" name="id" value={a.id} />
          <ConfirmButton title="Delete article?" message={`Delete "${a.title}"?`} className={btnDanger}>Delete</ConfirmButton>
        </ActionForm>
      </Card>
    </>
  );
}
