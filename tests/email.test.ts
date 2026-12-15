import { test } from "node:test";
import assert from "node:assert/strict";
import { getEmailConfig, isValidEmail, sendEmail, type NotificationKind, type SendResult } from "../lib/email";
import { buildEmail, escapeHtml, type OrderForEmail } from "../lib/emailTemplates";
import { parseOrderRef, orderRef } from "../lib/orderLinks";
import {
  BACKOFF_MIN, LEASE_MS, MAX_AGE_MS, MAX_ATTEMPTS, dispatchOne,
  type Claimed, type OrderView, type OutboxStore,
} from "../lib/notificationLogic";

const base: OrderForEmail = {
  id: "ckabc123", accessToken: "11111111-2222-3333-4444-555555555555", orderNumber: 1042, customerName: "Priya  Sharma",
  subtotal: 130000, discount: 5000, prepaidDiscount: 2500, shippingFee: 0, total: 122500,
  addressLine1: "12 MG Road", addressLine2: null, city: "Chennai", state: "Tamil Nadu", pincode: "600001",
  trackingCarrier: null, trackingNumber: null, items: [{ name: "Brass Diya", price: 130000, quantity: 1 }],
};
const order: OrderView = { ...base, status: "PAID" };
const env = { NEXT_PUBLIC_SITE_URL: "https://shop.example.com/", NEXT_PUBLIC_STORE_NAME: "Diya Co", NEXT_PUBLIC_SUPPORT_EMAIL: "help@shop.example.com" };

// ---------------------------------------------------------------- config + address check
test("email config needs both the API key and the from address", () => {
  assert.equal(getEmailConfig({}), null);
  assert.equal(getEmailConfig({ RESEND_API_KEY: "k" }), null);
  assert.equal(getEmailConfig({ EMAIL_FROM: "a@b.com" }), null);
  assert.deepEqual(getEmailConfig({ RESEND_API_KEY: " k ", EMAIL_FROM: "Shop <o@b.com>", NEXT_PUBLIC_SUPPORT_EMAIL: "s@b.com" }), { apiKey: "k", from: "Shop <o@b.com>", replyTo: "s@b.com" });
});

test("isValidEmail accepts normal addresses and rejects junk / header injection", () => {
  assert.equal(isValidEmail("priya@example.com"), true);
  for (const bad of ["", "nope", "a@b", "a b@c.com", "a@b.com\nBcc: x@y.com", "<a@b.com>", "a".repeat(250) + "@b.com"]) assert.equal(isValidEmail(bad), false, bad);
});

// ---------------------------------------------------------------- templates
test("confirmation email: subject, items, total, address and a working order link", () => {
  const m = buildEmail("ORDER_CONFIRMED", base, env);
  assert.equal(m.subject, "Order #1042 confirmed | Diya Co");
  assert.match(m.html, /Priya/);
  assert.match(m.html, /Brass Diya/);
  assert.match(m.text, /1,225\.00/);
  assert.match(m.text, /12 MG Road/);
  assert.ok(m.html.includes(`https://shop.example.com/o/${base.id}.${base.accessToken}`), "no double slash, ref present");
  assert.ok(m.text.includes(`https://shop.example.com/o/${base.id}.${base.accessToken}`));
  assert.match(m.html, /help@shop\.example\.com/);
});

test("shipped email uses tracking when present and a graceful fallback when not", () => {
  const none = buildEmail("ORDER_SHIPPED", base, env);
  assert.match(none.text, /our courier partner/);
  assert.match(none.text, /details will be shared soon/);
  const has = buildEmail("ORDER_SHIPPED", { ...base, trackingCarrier: "Delhivery", trackingNumber: "DL123" }, env);
  assert.match(has.text, /Delhivery, number DL123/);
  assert.match(has.html, /<strong>DL123<\/strong>/);
  assert.equal(has.subject, "Order #1042 has shipped | Diya Co");
});

test("review email links to /r/ and names the product, or 'first and N more'", () => {
  const one = buildEmail("REVIEW_REQUEST", base, env);
  assert.ok(one.html.includes(`https://shop.example.com/r/${base.id}.${base.accessToken}`));
  assert.match(one.text, /Brass Diya/);
  const many = buildEmail("REVIEW_REQUEST", { ...base, items: ["A", "B", "C"].map((name) => ({ name, price: 1, quantity: 1 })) }, env);
  assert.match(many.text, /A and 2 more/);
});

test("customer-controlled text is escaped in HTML and cannot break the subject line", () => {
  const evil = { ...base, customerName: "<script>alert(1)</script> Bob", addressLine1: `"><img src=x onerror=alert(1)>`, items: [{ name: "<b>Diya</b> & co", price: 100, quantity: 1 }] };
  const m = buildEmail("ORDER_CONFIRMED", evil, env);
  assert.doesNotMatch(m.html, /<script>|<img src=x|<b>Diya/);
  assert.equal((m.html.match(/<img /g) ?? []).length, 1, "only the shop logo is an image");
  assert.match(m.html, /&lt;b&gt;Diya&lt;\/b&gt; &amp; co/);
  const s = buildEmail("ORDER_CONFIRMED", { ...base, customerName: "Eve\r\nBcc: x@y.com" }, env);
  assert.doesNotMatch(s.subject, /[\r\n]/);
  assert.equal(escapeHtml(`<>&"'`), "&lt;&gt;&amp;&quot;&#39;");
});

test("without env the links fall back to localhost and the store is called Shop", () => {
  const m = buildEmail("ORDER_CONFIRMED", base, {});
  assert.equal(m.subject, "Order #1042 confirmed | Shop");
  assert.match(m.html, /http:\/\/localhost:3000\/o\//);
});

// ---------------------------------------------------------------- order links
test("order refs round-trip and reject malformed input", () => {
  const ref = orderRef(base);
  assert.deepEqual(parseOrderRef(ref), { orderId: base.id, token: base.accessToken });
  for (const bad of ["", "nodot", ".x", "x.", "a/b.c", "a.b/c", "a".repeat(300) + ".b", "%E0%A4%A.x"]) assert.equal(parseOrderRef(bad), null, bad);
});

// ---------------------------------------------------------------- Resend client
const cfg = { apiKey: "re_test", from: "Diya Co <orders@shop.example.com>", replyTo: "help@shop.example.com" };
const msg = buildEmail("ORDER_CONFIRMED", base, env);
const reply = (status: number, body: unknown): typeof fetch => (async () => new Response(JSON.stringify(body), { status })) as any;

test("sendEmail: success returns the id; bearer token, recipient, from and reply-to are sent", async () => {
  let url = "", auth = "", body: any;
  const f: typeof fetch = (async (u: any, init: any) => { url = String(u); auth = init.headers.Authorization; body = JSON.parse(init.body); return new Response(JSON.stringify({ id: "em_1" }), { status: 200 }); }) as any;
  assert.deepEqual(await sendEmail("priya@example.com", msg, cfg, f), { ok: true, messageId: "em_1" });
  assert.equal(url, "https://api.resend.com/emails");
  assert.equal(auth, "Bearer re_test");
  assert.deepEqual(body.to, ["priya@example.com"]);
  assert.equal(body.from, cfg.from);
  assert.equal(body.reply_to, "help@shop.example.com");
  assert.equal(body.subject, msg.subject);
  assert.ok(body.html && body.text);
});

test("sendEmail: bad key / bad sender / invalid address are permanent; rate limit and 5xx are retryable", async () => {
  const err = (status: number, name: string) => sendEmail("a@b.com", msg, cfg, reply(status, { name, message: "m" }));
  assert.equal((await err(401, "invalid_api_key") as any).retryable, false);
  assert.equal((await err(403, "invalid_from_address") as any).retryable, false);
  assert.equal((await err(422, "validation_error") as any).retryable, false);
  assert.equal((await err(429, "rate_limit_exceeded") as any).retryable, true);
  assert.equal((await err(500, "application_error") as any).retryable, true);
  assert.equal((await err(503, "x") as any).retryable, true);
});

test("sendEmail: network failure is retryable; missing config is reported, not thrown; a 200 without id is not success", async () => {
  const boom: typeof fetch = (async () => { throw new Error("ECONNRESET"); }) as any;
  const r = await sendEmail("a@b.com", msg, cfg, boom);
  assert.equal(r.ok, false);
  assert.equal((r as any).retryable, true);
  const none = await sendEmail("a@b.com", msg, null);
  assert.match((none as any).error, /not configured/);
  assert.equal((await sendEmail("a@b.com", msg, cfg, reply(200, {}))).ok, false);
});

// ---------------------------------------------------------------- outbox state machine (in-memory store)
type Row = Claimed & { status: "PENDING" | "SENT" | "FAILED"; nextAttemptAt: Date; lastError?: string; messageId?: string };

function makeStore(rows: Row[], orders: Record<string, OrderView | null>): OutboxStore {
  return {
    async claim(id, now, lease) {
      const r = rows.find((x) => x.id === id);
      if (!r || r.status !== "PENDING" || r.nextAttemptAt > now) return null;
      r.attempts += 1; r.nextAttemptAt = lease; // same effect as the Prisma updateMany
      return { id: r.id, orderId: r.orderId, type: r.type, toEmail: r.toEmail, attempts: r.attempts, createdAt: r.createdAt };
    },
    async loadOrder(orderId) { return orders[orderId] ?? null; },
    async markSent(id, messageId) { const r = rows.find((x) => x.id === id)!; r.status = "SENT"; r.messageId = messageId; },
    async markFailed(id, error) { const r = rows.find((x) => x.id === id)!; r.status = "FAILED"; r.lastError = error; },
    async scheduleRetry(id, error, at) { const r = rows.find((x) => x.id === id)!; r.lastError = error; r.nextAttemptAt = at; },
  };
}
const NOW = new Date("2026-12-02T10:00:00Z");
const row = (over: Partial<Row> = {}): Row => ({
  id: "n1", orderId: "o1", type: "ORDER_CONFIRMED" as NotificationKind, toEmail: "priya@example.com", attempts: 0,
  createdAt: NOW, status: "PENDING", nextAttemptAt: NOW, ...over,
});
const ok: SendResult = { ok: true, messageId: "em_1" };
const temp: SendResult = { ok: false, error: "503", retryable: true };
const perm: SendResult = { ok: false, error: "invalid_from_address: domain not verified", retryable: false };

test("sends once to the stored address with the right email, and marks SENT", async () => {
  const rows = [row()];
  let sentTo = "", subject = "";
  const out = await dispatchOne(makeStore(rows, { o1: order }), "n1", async (to, m) => { sentTo = to; subject = m.subject; return ok; }, NOW, env);
  assert.equal(out, "sent");
  assert.equal(rows[0].status, "SENT");
  assert.equal(rows[0].messageId, "em_1");
  assert.equal(sentTo, "priya@example.com");
  assert.match(subject, /#1042 confirmed/);
});

test("two workers racing for the same row send exactly one email", async () => {
  const rows = [row()];
  const store = makeStore(rows, { o1: order });
  let sends = 0;
  const send = async () => { sends++; await new Promise((r) => setTimeout(r, 5)); return ok; };
  const [a, b] = await Promise.all([dispatchOne(store, "n1", send, NOW, env), dispatchOne(store, "n1", send, NOW, env)]);
  assert.equal(sends, 1);
  assert.deepEqual([a, b].sort(), ["sent", "skipped"]);
});

test("a row that is not due yet (or already sent) is left alone", async () => {
  const later = [row({ nextAttemptAt: new Date(NOW.getTime() + 60_000) })];
  assert.equal(await dispatchOne(makeStore(later, { o1: order }), "n1", async () => ok, NOW, env), "skipped");
  const done = [row({ status: "SENT" })];
  assert.equal(await dispatchOne(makeStore(done, { o1: order }), "n1", async () => ok, NOW, env), "skipped");
});

test("temporary failures back off 1, 5, 30, 120 minutes, then give up after MAX_ATTEMPTS", async () => {
  const rows = [row()];
  const store = makeStore(rows, { o1: order });
  let now = NOW;
  const waits: number[] = [];
  for (let i = 0; i < MAX_ATTEMPTS - 1; i++) {
    assert.equal(await dispatchOne(store, "n1", async () => temp, now, env), "retry");
    waits.push((rows[0].nextAttemptAt.getTime() - now.getTime()) / 60_000);
    now = rows[0].nextAttemptAt;
  }
  assert.deepEqual(waits, BACKOFF_MIN.slice(0, MAX_ATTEMPTS - 1));
  assert.equal(await dispatchOne(store, "n1", async () => temp, now, env), "failed");
  assert.equal(rows[0].status, "FAILED");
  assert.equal(rows[0].attempts, MAX_ATTEMPTS);
});

test("a permanent error fails immediately and records the reason", async () => {
  const rows = [row()];
  assert.equal(await dispatchOne(makeStore(rows, { o1: order }), "n1", async () => perm, NOW, env), "failed");
  assert.match(rows[0].lastError!, /invalid_from_address/);
});

test("while a worker is sending, the row is leased so nobody else sends it", async () => {
  const rows = [row()];
  await dispatchOne(makeStore(rows, { o1: order }), "n1", async () => temp, NOW, env);
  assert.ok(rows[0].nextAttemptAt.getTime() - NOW.getTime() < LEASE_MS);
});

test("emails older than 24h are dropped instead of sent late", async () => {
  const rows = [row({ createdAt: new Date(NOW.getTime() - MAX_AGE_MS - 1000) })];
  let sent = false;
  assert.equal(await dispatchOne(makeStore(rows, { o1: order }), "n1", async () => { sent = true; return ok; }, NOW, env), "failed");
  assert.equal(sent, false);
});

test("no email is sent for an order that is cancelled / not shipped / missing", async () => {
  const send = async () => { throw new Error("must not send"); };
  for (const [type, status] of [["ORDER_CONFIRMED", "CANCELLED"], ["ORDER_CONFIRMED", "PENDING"], ["ORDER_SHIPPED", "PAID"], ["REVIEW_REQUEST", "CANCELLED"]] as const) {
    const rows = [row({ type })];
    assert.equal(await dispatchOne(makeStore(rows, { o1: { ...order, status } }), "n1", send, NOW, env), "failed", `${type}/${status}`);
  }
  assert.equal(await dispatchOne(makeStore([row()], { o1: null }), "n1", send, NOW, env), "failed");
});

test("shipped and review emails are allowed for SHIPPED and DELIVERED orders", async () => {
  for (const type of ["ORDER_SHIPPED", "REVIEW_REQUEST"] as const) for (const status of ["SHIPPED", "DELIVERED"]) {
    const rows = [row({ type })];
    assert.equal(await dispatchOne(makeStore(rows, { o1: { ...order, status } }), "n1", async () => ok, NOW, env), "sent", `${type}/${status}`);
  }
});

test("site URL falls back to Vercel's production domain, and localhost is detected", async () => {
  const { siteUrl, isLocalSiteUrl } = await import("../lib/emailTemplates");
  assert.equal(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "shop.example.com" }), "https://shop.example.com");
  assert.equal(siteUrl({ NEXT_PUBLIC_SITE_URL: "https://a.in/", VERCEL_PROJECT_PRODUCTION_URL: "b.in" }), "https://a.in");
  assert.equal(isLocalSiteUrl("http://localhost:3000"), true);
  assert.equal(isLocalSiteUrl("http://127.0.0.1:3000"), true);
  assert.equal(isLocalSiteUrl("https://littleleap.in"), false);
});
