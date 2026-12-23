import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ON_SALE } from "@/lib/constants";
import { couponCheckSchema } from "@/lib/validators";
import { listOffers } from "@/lib/coupons";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { apiError, apiFromException, tooLarge } from "@/lib/api";

// Lists only coupons an admin marked "Show at checkout". Private codes can never be discovered here.
const schema = couponCheckSchema.omit({ code: true });

export async function POST(req: Request) {
  if (!(await rateLimit(`offers:${clientIp(req.headers)}`, 40, 10 * 60 * 1000))) {
    return apiError("Too many requests. Please slow down.", 429);
  }
  if (tooLarge(req, 20_000)) return apiError("Request is too large.", 413);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError("Invalid request", 400);
  try {
    const qty = new Map<string, number>();
    for (const i of parsed.data.items) qty.set(i.productId, (qty.get(i.productId) ?? 0) + i.quantity);
    const products = await prisma.product.findMany({ where: { id: { in: [...qty.keys()] }, ...ON_SALE }, select: { id: true, price: true } });
    const subtotal = products.reduce((s, p) => s + p.price * (qty.get(p.id) ?? 0), 0);
    const offers = await listOffers(subtotal, { email: parsed.data.email, phone: parsed.data.phone });
    return NextResponse.json({ offers }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return apiFromException("coupon.available", e);
  }
}
