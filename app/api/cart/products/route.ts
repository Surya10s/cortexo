import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ON_SALE } from "@/lib/constants";
import { apiError, apiFromException, tooLarge } from "@/lib/api";
import { rateLimit, clientIp } from "@/lib/rateLimit";

// Display data only. Checkout recalculates everything server-side.
const schema = z.object({ ids: z.array(z.string().min(1)).max(50) });

export async function POST(req: Request) {
  // Public + hits the database, so cap it (a real shopper makes a handful of these per visit).
  if (!(await rateLimit(`cart:${clientIp(req.headers)}`, 60, 60 * 1000))) return apiError("Too many requests. Please slow down.", 429);
  if (tooLarge(req, 10_000)) return apiError("Request is too large.", 413);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError("Invalid request", 400);
  try {
    const products = await prisma.product.findMany({
      where: { id: { in: parsed.data.ids }, ...ON_SALE },
      select: { id: true, slug: true, name: true, price: true, image: true, stock: true },
    });
    return NextResponse.json({ products }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return apiFromException("cart.products", e);
  }
}
