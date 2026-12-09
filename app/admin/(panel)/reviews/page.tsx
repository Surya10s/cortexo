import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Stars from "@/components/Stars";
import ConfirmButton from "@/components/admin/ConfirmButton";
import ActionForm, { SubmitButton } from "@/components/admin/form";
import { Badge, Card, Flash, PageHeader, Pagination, btnGhost, btnPrimary, btnSmall } from "@/components/admin/ui";
import { deleteReview, setReviewStatus } from "../../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reviews" };
const PER_PAGE = 15;

export default async function AdminReviews({ searchParams }: { searchParams: Promise<{ status?: string; page?: string; ok?: string; error?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = sp.status === "PUBLISHED" || sp.status === "HIDDEN" ? sp.status : "";
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const where: Prisma.ReviewWhereInput = status ? { status } : {};
  const [reviews, total] = await Promise.all([
    prisma.review.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE, include: { product: { select: { name: true, slug: true } }, order: { select: { orderNumber: true } } } }),
    prisma.review.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const hrefFor = (p: number) => {
    const u = new URLSearchParams();
    if (status) u.set("status", status);
    if (p > 1) u.set("page", String(p));
    const qs = u.toString();
    return qs ? `/admin/reviews?${qs}` : "/admin/reviews";
  };

  return (
    <>
      <PageHeader title="Reviews" subtitle="Only customers with shipped orders can review, and reviews publish immediately. Hide anything abusive or off-topic." />
      <Flash ok={sp.ok} error={sp.error} />
      <div className="mb-4 flex gap-2 text-sm">
        {[["", "All"], ["PUBLISHED", "Published"], ["HIDDEN", "Hidden"]].map(([v, label]) => (
          <Link key={v} href={v ? `/admin/reviews?status=${v}` : "/admin/reviews"} className={status === v ? btnPrimary : btnGhost}>{label}</Link>
        ))}
      </div>
      <ul className="space-y-3">
        {reviews.length === 0 && <li><Card><p className="py-6 text-center text-sm text-stone-500">No reviews here yet.</p></Card></li>}
        {reviews.map((r) => (
          <li key={r.id}>
            <Card className={r.status === "HIDDEN" ? "opacity-70" : ""}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Stars value={r.rating} />
                  <Link href={`/products/${r.product.slug}`} target="_blank" className="text-sm font-medium underline">{r.product.name}</Link>
                  {r.status === "HIDDEN" && <Badge tone="gray">Hidden</Badge>}
                </div>
                <span className="text-xs text-stone-500">{r.authorName} · order #{r.order.orderNumber} · {r.createdAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</span>
              </div>
              {r.title && <p className="mt-2 text-sm font-semibold">{r.title}</p>}
              <p className="mt-1 whitespace-pre-line break-words text-sm text-stone-700">{r.body}</p>
              <div className="mt-3 flex gap-2">
                <ActionForm action={setReviewStatus}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="status" value={r.status === "PUBLISHED" ? "HIDDEN" : "PUBLISHED"} />
                  <SubmitButton className={btnSmall}>{r.status === "PUBLISHED" ? "Hide" : "Publish"}</SubmitButton>
                </ActionForm>
                <ActionForm action={deleteReview}><input type="hidden" name="id" value={r.id} /><ConfirmButton title="Delete review?" message="Delete this review permanently? This cannot be undone." className={`${btnSmall} inline-flex items-center gap-1.5 text-red-600`}>Delete</ConfirmButton></ActionForm>
              </div>
            </Card>
          </li>
        ))}
      </ul>
      <Pagination page={page} pages={pages} hrefFor={hrefFor} />
    </>
  );
}
