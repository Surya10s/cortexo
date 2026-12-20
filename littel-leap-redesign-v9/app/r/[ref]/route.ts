import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseOrderRef } from "@/lib/orderLinks";
import { constEq } from "@/lib/session";

export const dynamic = "force-dynamic";

// Behind a proxy req.url can be an internal host, so build redirects from the public site URL.
const base = (req: Request) => process.env.NEXT_PUBLIC_SITE_URL || req.url;

// Short link used by the review-request email: /r/<orderId>.<token>.
// One product in the order -> straight to its review form; several -> the order page, which lists a review link per product.
export async function GET(req: Request, { params }: { params: Promise<{ ref: string }> }) {
  const parsed = parseOrderRef((await params).ref);
  const fallback = () => NextResponse.redirect(new URL("/track", base(req)));
  if (!parsed) return fallback();
  const order = await prisma.order
    .findUnique({ where: { id: parsed.orderId }, select: { id: true, accessToken: true, items: { select: { product: { select: { slug: true } } } } } })
    .catch(() => null);
  if (!order || !constEq(parsed.token, order.accessToken)) return fallback();

  const slugs = [...new Set(order.items.map((i) => i.product.slug))];
  const q = `orderId=${encodeURIComponent(order.id)}&t=${encodeURIComponent(order.accessToken)}`;
  const target = slugs.length === 1 ? `/products/${slugs[0]}/review?${q}` : `/order/success?${q}#items-h`;
  const res = NextResponse.redirect(new URL(target, base(req)));
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Referrer-Policy", "no-referrer");
  return res;
}
