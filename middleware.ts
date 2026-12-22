import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, verifyToken } from "@/lib/session";
import { ORDER_COOKIE, ORDER_COOKIE_MAX_AGE, isOrderId, isOrderToken } from "@/lib/orderCookie";

export async function middleware(req: NextRequest) {
  if (!req.nextUrl.pathname.startsWith("/admin")) return hideOrderToken(req);
  if (req.nextUrl.pathname === "/admin/login") return NextResponse.next();
  if (await verifyToken(req.cookies.get(COOKIE)?.value)) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/admin/login";
  url.search = "";
  return NextResponse.redirect(url);
}

/**
 * Order and review pages are opened with a secret (?t=...) that unlocks the customer's name, address and phone. Analytics and
 * ad tags report the page address, so the secret is moved into an httpOnly cookie before any page or script loads.
 */
function hideOrderToken(req: NextRequest) {
  const orderId = req.nextUrl.searchParams.get("orderId");
  const token = req.nextUrl.searchParams.get("t");
  if (!isOrderId(orderId) || !isOrderToken(token)) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.searchParams.delete("t");
  const res = NextResponse.redirect(url);
  res.cookies.set(ORDER_COOKIE + orderId, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: ORDER_COOKIE_MAX_AGE });
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = { matcher: ["/admin/:path*", "/order/success", "/products/:slug/review"] };
