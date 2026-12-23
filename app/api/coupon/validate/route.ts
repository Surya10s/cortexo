import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ON_SALE } from "@/lib/constants";
import { couponCheckSchema } from "@/lib/validators";
import { validateCoupon } from "@/lib/coupons";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { apiError, apiFromException, tooLarge } from "@/lib/api";

export async function POST(req: Request) {
  // Limit guessing of coupon codes.
  if (!(await rateLimit(`coupon:${clientIp(req.headers)}`, 15, 10 * 60 * 1000))) {
    return apiError("Too many attempts. Please wait a few minutes.", 429);
  }
  if (tooLarge(req, 20_000)) return apiError("Request is too large.", 413);
  const parsed = couponCheckSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError("Invalid request", 400);

  try {
    const qty = new Map<string, number>();
    for (const i of parsed.data.items) qty.set(i.productId, (qty.get(i.productId) ?? 0) + i.quantity);
    const products = await prisma.product.findMany({ where: { id: { in: [...qty.keys()] }, ...ON_SALE }, select: { id: true, price: true } });
    const subtotal = products.reduce((s, p) => s + p.price * (qty.get(p.id) ?? 0), 0);

    const r = await validateCoupon(parsed.data.code, subtotal, { email: parsed.data.email, phone: parsed.data.phone });
    if (!r.ok) return apiError(r.error, 400);
    return NextResponse.json({ code: r.code, discount: r.discount });
  } catch (e) {
    return apiFromException("coupon.validate", e);
  }
}
