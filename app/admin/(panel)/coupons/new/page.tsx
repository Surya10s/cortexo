import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import CouponForm from "@/components/admin/CouponForm";
import { Flash, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Add coupon" };

export default async function NewCoupon({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  return (
    <>
      <Link href="/admin/coupons" className="text-sm text-stone-500 hover:underline">&larr; Coupons</Link>
      <div className="mt-2"><PageHeader title="Add coupon" /></div>
      <Flash error={error} />
      <CouponForm />
    </>
  );
}
