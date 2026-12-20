import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseOrderRef } from "@/lib/orderLinks";
import { constEq } from "@/lib/session";

export const dynamic = "force-dynamic";

// Behind a proxy req.url can be an internal host, so build redirects from the public site URL.
const base = (req: Request) => process.env.NEXT_PUBLIC_SITE_URL || req.url;

// Short link used by the "View your order" button in emails: /o/<orderId>.<token> -> the order page.
export async function GET(req: Request, { params }: { params: Promise<{ ref: string }> }) {
  const parsed = parseOrderRef((await params).ref);
  const home = () => NextResponse.redirect(new URL("/track", base(req)));
  if (!parsed) return home();
  const order = await prisma.order.findUnique({ where: { id: parsed.orderId }, select: { id: true, accessToken: true } }).catch(() => null);
  if (!order || !constEq(parsed.token, order.accessToken)) return home();
  const res = NextResponse.redirect(new URL(`/order/success?orderId=${order.id}&t=${order.accessToken}`, base(req)));
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Referrer-Policy", "no-referrer");
  return res;
}
