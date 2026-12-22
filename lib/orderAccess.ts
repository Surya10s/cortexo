import { cookies } from "next/headers";
import { ORDER_COOKIE, ORDER_COOKIE_MAX_AGE, isOrderId, isOrderToken } from "./orderCookie";

/**
 * The secret that opens one order: from the link (?t=...) or, once middleware.ts has moved it out of the address bar,
 * from that order's httpOnly cookie. Callers must still compare it with the order's accessToken (constEq).
 */
export async function orderToken(orderId?: string, fromUrl?: string): Promise<string | undefined> {
  if (fromUrl) return fromUrl;
  return orderId ? (await cookies()).get(ORDER_COOKIE + orderId)?.value : undefined;
}

/**
 * For server actions, whose redirects do not pass through middleware.ts: remember the secret so the next address does not need it.
 * Storing an unverified token is harmless, because every page compares it with the order again.
 */
export async function rememberOrder(orderId: string, token: string) {
  if (!isOrderId(orderId) || !isOrderToken(token)) return;
  (await cookies()).set(ORDER_COOKIE + orderId, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: ORDER_COOKIE_MAX_AGE });
}
