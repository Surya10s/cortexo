// Short links used in emails (/o/<ref> = order page, /r/<ref> = review form). The order id and its
// secret access token travel together as a single "<orderId>.<token>" segment.
// ids are cuids and tokens are uuids: neither contains a ".".
export const orderRef = (o: { id: string; accessToken: string }) => `${o.id}.${o.accessToken}`;

export function parseOrderRef(ref: string): { orderId: string; token: string } | null {
  let s = ref;
  try { s = decodeURIComponent(ref); } catch { return null; }
  const i = s.lastIndexOf(".");
  if (i < 1 || i === s.length - 1 || s.length > 200) return null;
  const orderId = s.slice(0, i);
  const token = s.slice(i + 1);
  if (!/^[A-Za-z0-9_-]+$/.test(orderId) || !/^[A-Za-z0-9-]+$/.test(token)) return null;
  return { orderId, token };
}
