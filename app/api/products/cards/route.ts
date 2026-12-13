import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, apiFromException, tooLarge } from "@/lib/api";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { getCardsByIds } from "@/lib/data";

// Display data for the wishlist and "recently viewed" (ids live in the visitor's browser).
const schema = z.object({ ids: z.array(z.string().min(1).max(40)).max(24) });

export async function POST(req: Request) {
  if (!(await rateLimit(`cards:${clientIp(req.headers)}`, 60, 60 * 1000))) return apiError("Too many requests. Please slow down.", 429);
  if (tooLarge(req, 5_000)) return apiError("Request is too large.", 413);
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError("Invalid request", 400);
  try {
    return NextResponse.json({ products: await getCardsByIds(parsed.data.ids) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return apiFromException("products.cards", e);
  }
}
