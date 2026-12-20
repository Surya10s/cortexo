"use client";
import Link from "next/link";
import { saveCoupon } from "@/app/admin/actions";
import ActionForm, { SubmitButton } from "./form";
import { Card, Field } from "./ui";
import { btnGhost, btnPrimary, inputCls } from "./styles";

type C = {
  id: string; code: string; description: string | null; type: "PERCENT" | "FLAT"; value: number; minSubtotal: number;
  maxDiscount: number | null; expiresAt: Date | null; usageLimit: number | null; usedCount: number; isActive: boolean;
  firstOrderOnly: boolean; perCustomerLimit: number | null; isPublic: boolean;
};

const ymd = (d: Date | null) => (d ? new Date(d.getTime() + 5.5 * 3600e3).toISOString().slice(0, 10) : "");

export default function CouponForm({ coupon }: { coupon?: C }) {
  return (
    <ActionForm action={saveCoupon} className="max-w-2xl space-y-6">
      {coupon && <input type="hidden" name="id" value={coupon.id} />}
      <Card>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Code" name="code" hint={coupon ? "The code cannot be changed. Create a new coupon instead." : "Letters, numbers, - or _"}>
            <input name="code" required maxLength={30} defaultValue={coupon?.code} readOnly={!!coupon} placeholder="DIWALI20" className={`${inputCls} uppercase`} /></Field>
          <Field label="Type" name="type">
            <select name="type" defaultValue={coupon?.type ?? "PERCENT"} className={inputCls}>
              <option value="PERCENT">Percent off</option><option value="FLAT">Flat amount off (Rs.)</option>
            </select></Field>
          <Field label="Value" name="value" hint="Percent (1 to 90) or rupees, depending on the type.">
            <input name="value" type="number" step="0.01" min="1" required className={inputCls}
              defaultValue={coupon ? (coupon.type === "PERCENT" ? coupon.value : coupon.value / 100) : ""} /></Field>
          <Field label="Max discount (Rs.)" name="maxDiscount" hint="Only for percent coupons. Optional.">
            <input name="maxDiscount" type="number" min="0" defaultValue={coupon?.maxDiscount ? coupon.maxDiscount / 100 : ""} className={inputCls} /></Field>
          <Field label="Minimum spend (Rs.)" name="minSubtotal"><input name="minSubtotal" type="number" min="0" defaultValue={coupon ? coupon.minSubtotal / 100 : 0} className={inputCls} /></Field>
          <Field label="Usage limit" name="usageLimit" hint={coupon ? `Used ${coupon.usedCount} times so far.` : "Total uses allowed. Optional."}>
            <input name="usageLimit" type="number" min="1" defaultValue={coupon?.usageLimit ?? ""} className={inputCls} /></Field>
          <Field label="Uses per customer" name="perCustomerLimit" hint="Paid uses allowed per email / phone. Optional.">
            <input name="perCustomerLimit" type="number" min="1" defaultValue={coupon?.perCustomerLimit ?? ""} className={inputCls} /></Field>
          <Field label="Expires on" name="expiresAt" hint="Optional. Valid until the end of that day (IST)."><input name="expiresAt" type="date" defaultValue={ymd(coupon?.expiresAt ?? null)} className={inputCls} /></Field>
          <Field label="Description" name="description" hint="Shown under the code at checkout when the coupon is public."><input name="description" maxLength={120} defaultValue={coupon?.description ?? ""} className={inputCls} /></Field>
        </div>
        <label className="mt-4 flex items-center gap-2 text-sm"><input type="checkbox" name="firstOrderOnly" defaultChecked={coupon?.firstOrderOnly ?? false} /> First order only (customers with an earlier paid order cannot use it)</label>
        <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="isPublic" defaultChecked={coupon?.isPublic ?? true} /> Show at checkout (customers see this code under "Apply coupon"; leave off for private codes)</label>
        <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="isActive" defaultChecked={coupon?.isActive ?? true} /> Active</label>
      </Card>
      <div className="flex gap-2">
        <SubmitButton className={btnPrimary} pendingText="Saving...">{coupon ? "Save changes" : "Create coupon"}</SubmitButton>
        <Link href="/admin/coupons" className={btnGhost}>Cancel</Link>
      </div>
    </ActionForm>
  );
}
