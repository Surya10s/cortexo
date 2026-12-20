import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge, Flash, PageHeader, btnPrimary, btnSmall, tableWrap, tdCls, thCls } from "@/components/admin/ui";
import ClickableRow from "@/components/admin/ClickableRow";

export const dynamic = "force-dynamic";
export const metadata = { title: "Learning hub" };

export default async function AdminArticles({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireAdmin();
  const { ok, error } = await searchParams;
  const rows = await prisma.article.findMany({ orderBy: [{ isPublished: "desc" }, { updatedAt: "desc" }], select: { id: true, title: true, slug: true, isPublished: true, publishedAt: true, topic: true } });
  return (
    <>
      <PageHeader title="Learning hub" subtitle="Guides for parents. They connect to your products by age, skill, or specific toys." action={<Link href="/admin/articles/new" className={btnPrimary}>+ Add article</Link>} />
      <Flash ok={ok} error={error} />
      <div className={tableWrap}>
        <table className="w-full text-sm">
          <thead className="border-b bg-canvas"><tr><th className={thCls}>Article</th><th className={thCls}>Label</th><th className={thCls}>Status</th><th className={thCls}></th></tr></thead>
          <tbody className="divide-y">
            {rows.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-muted">No articles yet. Run <code>npm run db:seed</code> to add the starter guides.</td></tr>}
            {rows.map((a) => (
              <ClickableRow key={a.id} href={`/admin/articles/${a.id}`}>
                <td className={tdCls}><Link href={`/admin/articles/${a.id}`} className="font-medium hover:underline">{a.title}</Link><p className="text-xs text-muted">/learn/{a.slug}</p></td>
                <td className={tdCls}>{a.topic ?? "—"}</td>
                <td className={tdCls}><Badge tone={a.isPublished ? "green" : "gray"}>{a.isPublished ? "Published" : "Draft"}</Badge></td>
                <td className={tdCls}><Link href={`/admin/articles/${a.id}`} className={btnSmall}>Edit</Link></td>
              </ClickableRow>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
