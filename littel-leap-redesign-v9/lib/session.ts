// Web Crypto only, so it runs in both middleware (Edge) and Node.
// Cookie tokens are signed with SESSION_SECRET (NOT the admin password).
export const COOKIE = "admin_session";
export const TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const enc = new TextEncoder();

export function authConfigured() {
  const secret = process.env.SESSION_SECRET ?? "";
  const pw = process.env.ADMIN_PASSWORD ?? "";
  return secret.length >= 32 && pw.length >= 12 && secret !== pw;
}

async function hmac(msg: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(process.env.SESSION_SECRET ?? ""),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(msg));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function constEq(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function createToken() {
  const exp = Date.now() + TTL_MS;
  const nonce = crypto.randomUUID();
  const body = `${exp}.${nonce}`;
  return `${body}.${await hmac("admin:" + body)}`;
}

export async function verifyToken(token?: string) {
  if (!token || !authConfigured()) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [exp, nonce, sig] = parts;
  if (!exp || !nonce || !sig || !(Number(exp) > Date.now())) return false;
  return constEq(sig, await hmac(`admin:${exp}.${nonce}`));
}

export async function passwordMatches(input: string) {
  if (!authConfigured()) return false;
  // Compare HMACs of both values so the comparison is fixed-length and constant-time.
  return constEq(await hmac("pw:" + input), await hmac("pw:" + process.env.ADMIN_PASSWORD));
}
