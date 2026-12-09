import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CouponForm from "@/components/admin/CouponForm";
import { Flash, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit coupon" };

export default async function EditCoupon({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; ok?: string }> }) {
  await requireAdmin();
  const [{ id }, { error, ok }] = await Promise.all([params, searchParams]);
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) notFound();
  return (
    <>
      <Link href="/admin/coupons" className="text-sm text-stone-500 hover:underline">&larr; Coupons</Link>
      <div className="mt-2"><PageHeader title={coupon.code} subtitle={`Used ${coupon.usedCount} times`} /></div>
      <Flash ok={ok} error={error} />
      <CouponForm coupon={coupon} />
    </>
  );
}
