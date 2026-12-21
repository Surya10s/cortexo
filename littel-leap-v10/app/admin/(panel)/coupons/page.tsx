import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/constants";
import ConfirmButton from "@/components/admin/ConfirmButton";
import ActionForm, { SubmitButton } from "@/components/admin/form";
import { Badge, Flash, PageHeader, btnPrimary, btnSmall, tableWrap, tdCls, thCls } from "@/components/admin/ui";
import { deleteCoupon, setCouponActive } from "../../actions";
import ClickableRow from "@/components/admin/ClickableRow";

export const dynamic = "force-dynamic";
export const metadata = { title: "Coupons" };

export default async function AdminCoupons({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireAdmin();
  const { ok, error } = await searchParams;
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  const now = new Date();
  return (
    <>
      <PageHeader title="Coupons" subtitle="Discount codes customers can enter at checkout." action={<Link href="/admin/coupons/new" className={btnPrimary}>+ Add coupon</Link>} />
      <Flash ok={ok} error={error} />
      <div className={tableWrap}>
        <table className="w-full text-sm">
          <thead className="border-b bg-canvas"><tr><th className={thCls}>Code</th><th className={thCls}>Discount</th><th className={thCls}>Min spend</th><th className={thCls}>Used</th><th className={thCls}>Expires</th><th className={thCls}>Status</th><th className={thCls}>Actions</th></tr></thead>
          <tbody className="divide-y">
            {coupons.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">No coupons yet.</td></tr>}
            {coupons.map((c) => {
              const expired = !!c.expiresAt && c.expiresAt < now;
              const used = c.usageLimit !== null && c.usedCount >= c.usageLimit;
              return (
                <ClickableRow key={c.id} href={`/admin/coupons/${c.id}`}>
                  <td className={`${tdCls} font-mono font-semibold`}><Link href={`/admin/coupons/${c.id}`} className="hover:underline">{c.code}</Link></td>
                  <td className={tdCls}>{c.type === "PERCENT" ? `${c.value}%${c.maxDiscount ? ` (max ${formatINR(c.maxDiscount)})` : ""}` : formatINR(c.value)}</td>
                  <td className={tdCls}>{c.minSubtotal ? formatINR(c.minSubtotal) : "-"}</td>
                  <td className={tdCls}>{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</td>
                  <td className={tdCls}>{c.expiresAt ? c.expiresAt.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" }) : "Never"}</td>
                  <td className={tdCls}>{expired ? <Badge tone="red">Expired</Badge> : used ? <Badge tone="amber">Fully used</Badge> : <Badge tone={c.isActive ? "green" : "gray"}>{c.isActive ? "Active" : "Off"}</Badge>}{c.isPublic && <span className="ml-1.5 text-xs text-muted">public</span>}</td>
                  <td className={tdCls}>
                    <div className="flex gap-1.5">
                      <Link href={`/admin/coupons/${c.id}`} className={btnSmall}>Edit</Link>
                      <ActionForm action={setCouponActive}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="value" value={String(!c.isActive)} /><SubmitButton className={btnSmall}>{c.isActive ? "Disable" : "Enable"}</SubmitButton></ActionForm>
                      <ActionForm action={deleteCoupon}><input type="hidden" name="id" value={c.id} /><ConfirmButton title="Delete coupon?" message={`Delete coupon ${c.code}? Past orders keep the code as text.`} className={`${btnSmall} inline-flex items-center gap-1.5 text-danger`}>Delete</ConfirmButton></ActionForm>
                    </div>
                  </td>
                </ClickableRow>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
