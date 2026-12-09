import { test } from "node:test";
import assert from "node:assert/strict";
import { checkPayment } from "../lib/paymentCheck";
import { rateLimit, _resetRateLimitForTests } from "../lib/rateLimit";
import { reserveCouponSlot, RESERVATION_MS } from "../lib/couponReservation";
import { getEnvWarnings } from "../lib/env";

// ------------------------------------------------------------ payment verification
const good = { order_id: "order_1", currency: "INR", amount: 5000, status: "captured" };
test("checkPayment: matching captured INR payment passes", () => {
  assert.deepEqual(checkPayment(good, "order_1", 5000), { ok: true, amount: 5000 });
  assert.deepEqual(checkPayment({ ...good, amount: "5000" }, "order_1", 5000), { ok: true, amount: 5000 }, "string amounts are normalised");
});
test("checkPayment: wrong order, amount, currency or status are rejected", () => {
  assert.equal(checkPayment({ ...good, order_id: "order_2" }, "order_1", 5000).ok, false);
  assert.equal(checkPayment({ ...good, order_id: undefined }, "order_1", 5000).ok, false);
  assert.equal(checkPayment({ ...good, amount: 100 }, "order_1", 5000).ok, false, "underpayment");
  assert.equal(checkPayment({ ...good, amount: 9000 }, "order_1", 5000).ok, false, "overpayment");
  assert.equal(checkPayment({ ...good, amount: "abc" }, "order_1", 5000).ok, false);
  assert.equal(checkPayment({ ...good, amount: 50.5 }, "order_1", 5000).ok, false);
  assert.equal(checkPayment({ ...good, currency: "USD" }, "order_1", 5000).ok, false);
  const auth = checkPayment({ ...good, status: "authorized" }, "order_1", 5000);
  assert.equal(auth.ok, false);
  if (!auth.ok) assert.equal(auth.status, 409, "not captured yet is retryable, not a hard failure");
  for (const status of ["created", "failed", "refunded"]) assert.equal(checkPayment({ ...good, status }, "order_1", 5000).ok, false);
});

// ------------------------------------------------------------ rate limiter
function withEnv(env: Record<string, string | undefined>, fn: () => Promise<void>) {
  return async () => {
    const saved = { u: process.env.UPSTASH_REDIS_REST_URL, t: process.env.UPSTASH_REDIS_REST_TOKEN, f: globalThis.fetch };
    for (const [k, v] of Object.entries(env)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
    _resetRateLimitForTests();
    const warn = console.warn; console.warn = () => {};
    try { await fn(); } finally {
      console.warn = warn; globalThis.fetch = saved.f;
      if (saved.u === undefined) delete process.env.UPSTASH_REDIS_REST_URL; else process.env.UPSTASH_REDIS_REST_URL = saved.u;
      if (saved.t === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN; else process.env.UPSTASH_REDIS_REST_TOKEN = saved.t;
    }
  };
}
const NO_REDIS = { UPSTASH_REDIS_REST_URL: undefined, UPSTASH_REDIS_REST_TOKEN: undefined };
const REDIS = { UPSTASH_REDIS_REST_URL: "https://redis.example/", UPSTASH_REDIS_REST_TOKEN: "tok" };

test("rateLimit (memory fallback): blocks after the limit, separate keys independent", withEnv(NO_REDIS, async () => {
  for (let i = 0; i < 3; i++) assert.equal(await rateLimit("a", 3, 60_000), true);
  assert.equal(await rateLimit("a", 3, 60_000), false);
  assert.equal(await rateLimit("b", 3, 60_000), true);
}));

test("rateLimit (Redis): shared counter decides, TTL set on first hit only", withEnv(REDIS, async () => {
  const calls: { url: string; body: unknown[][]; auth: string | null }[] = [];
  let n = 0;
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    calls.push({ url, body, auth: new Headers(init.headers).get("authorization") });
    if (body[0][0] === "INCR") { n++; return new Response(JSON.stringify([{ result: n }, { result: n === 1 ? -1 : 50_000 }])); }
    return new Response(JSON.stringify([{ result: 1 }]));
  }) as typeof fetch;
  assert.equal(await rateLimit("login:1.2.3.4", 2, 60_000), true);
  assert.equal(await rateLimit("login:1.2.3.4", 2, 60_000), true);
  assert.equal(await rateLimit("login:1.2.3.4", 2, 60_000), false, "3rd call is over the limit");
  assert.equal(calls[0].url, "https://redis.example/pipeline", "trailing slash handled");
  assert.equal(calls[0].auth, "Bearer tok");
  assert.equal(calls[0].body[0][1], "rl:login:1.2.3.4");
  assert.equal(calls.filter((c) => c.body[0][0] === "PEXPIRE").length, 1, "window started exactly once");
}));

test("rateLimit (Redis): a key that lost its TTL is repaired, never a permanent block", withEnv(REDIS, async () => {
  const seen: string[] = [];
  globalThis.fetch = (async (_u: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body)); seen.push(body[0][0]);
    return new Response(JSON.stringify(body[0][0] === "INCR" ? [{ result: 7 }, { result: -1 }] : [{ result: 1 }]));
  }) as typeof fetch;
  await rateLimit("k", 5, 1000);
  assert.ok(seen.includes("PEXPIRE"));
}));

test("rateLimit (Redis down): falls back to memory instead of failing open or throwing", withEnv(REDIS, async () => {
  globalThis.fetch = (async () => { throw new Error("network down"); }) as typeof fetch;
  assert.equal(await rateLimit("x", 2, 60_000), true);
  assert.equal(await rateLimit("x", 2, 60_000), true);
  assert.equal(await rateLimit("x", 2, 60_000), false, "still limited per-instance");
  globalThis.fetch = (async () => new Response("boom", { status: 500 })) as typeof fetch;
  _resetRateLimitForTests();
  assert.equal(await rateLimit("y", 1, 60_000), true);
  assert.equal(await rateLimit("y", 1, 60_000), false);
}));

test("env: production without Upstash gets a warning, with it does not", () => {
  const base = { NODE_ENV: "production", RESEND_API_KEY: "r", EMAIL_FROM: "a@b.c", NEXT_PUBLIC_SUPPORT_EMAIL: "s@b.c" };
  assert.ok(getEnvWarnings(base).some((w) => /UPSTASH/.test(w)));
  assert.ok(!getEnvWarnings({ ...base, UPSTASH_REDIS_REST_URL: "u", UPSTASH_REDIS_REST_TOKEN: "t" }).some((w) => /UPSTASH/.test(w)));
  assert.ok(!getEnvWarnings({ ...base, NODE_ENV: "development" }).some((w) => /UPSTASH/.test(w)));
});

// ------------------------------------------------------------ coupon reservation
type Row = Record<string, any>;
function fakeTx(coupon: Row | null, orders: Row[]) {
  const locks: string[] = [];
  const tx: any = {
    $executeRaw: async (strings: TemplateStringsArray, ...vals: unknown[]) => { locks.push(`${strings.join("?")}|${vals.join(",")}`); return 1; },
    coupon: { findUnique: async () => coupon },
    order: {
      count: async ({ where }: any) => orders.filter((o) =>
        o.couponId === where.couponId && o.status === where.status && o.createdAt > where.createdAt.gt &&
        !where.NOT.OR.some((c: Row) => Object.entries(c).every(([k, v]) => o[k] === v))).length,
    },
  };
  return { tx, locks };
}
const NOW = new Date("2026-12-04T10:00:00Z");
const ago = (ms: number) => new Date(NOW.getTime() - ms);
const buyer = { email: "me@x.com", phone: "9000000001" };
const pend = (over: Row = {}) => ({ couponId: "c1", status: "PENDING", createdAt: ago(60_000), email: "o@x.com", phone: "9000000002", ...over });
const cp = (over: Row = {}) => ({ usageLimit: 2, usedCount: 0, isActive: true, expiresAt: null, ...over });

test("coupon reservation: takes the per-coupon advisory lock first", async () => {
  const { tx, locks } = fakeTx(cp(), []);
  await reserveCouponSlot(tx, "c1", buyer, NOW);
  assert.equal(locks.length, 1);
  assert.match(locks[0], /pg_advisory_xact_lock/);
  assert.match(locks[0], /c1$/);
});
test("coupon reservation: unlimited coupons always pass", async () => {
  await reserveCouponSlot(fakeTx(cp({ usageLimit: null, usedCount: 999 }), [pend(), pend()]).tx, "c1", buyer, NOW);
});
test("coupon reservation: paid uses + OTHER buyers' live unpaid orders fill the limit", async () => {
  await assert.rejects(reserveCouponSlot(fakeTx(cp({ usedCount: 2 }), []).tx, "c1", buyer, NOW), /fully used/);
  await assert.rejects(reserveCouponSlot(fakeTx(cp({ usedCount: 1 }), [pend()]).tx, "c1", buyer, NOW), /fully used/);
  await assert.rejects(reserveCouponSlot(fakeTx(cp(), [pend(), pend({ email: "p@x.com", phone: "9000000003" })]).tx, "c1", buyer, NOW), /fully used/);
  await reserveCouponSlot(fakeTx(cp({ usedCount: 1 }), []).tx, "c1", buyer, NOW);
  await reserveCouponSlot(fakeTx(cp(), [pend()]).tx, "c1", buyer, NOW);
});
test("coupon reservation: the buyer's own earlier unpaid order (same email OR phone) does not block a retry", async () => {
  const limit1 = cp({ usageLimit: 1 });
  await reserveCouponSlot(fakeTx(limit1, [pend({ email: buyer.email, phone: "9111111111" })]).tx, "c1", buyer, NOW);
  await reserveCouponSlot(fakeTx(limit1, [pend({ email: "other@x.com", phone: buyer.phone })]).tx, "c1", buyer, NOW);
});
test("coupon reservation: stale, failed or other-coupon orders do not hold a slot", async () => {
  const limit1 = cp({ usageLimit: 1 });
  await reserveCouponSlot(fakeTx(limit1, [pend({ createdAt: ago(RESERVATION_MS + 1000) })]).tx, "c1", buyer, NOW);
  await reserveCouponSlot(fakeTx(limit1, [pend({ status: "FAILED" })]).tx, "c1", buyer, NOW);
  await reserveCouponSlot(fakeTx(limit1, [pend({ couponId: "c2" })]).tx, "c1", buyer, NOW);
});
test("coupon reservation: coupon disabled/expired/deleted between validation and order creation is refused", async () => {
  await assert.rejects(reserveCouponSlot(fakeTx(null, []).tx, "c1", buyer, NOW), /valid/);
  await assert.rejects(reserveCouponSlot(fakeTx(cp({ isActive: false }), []).tx, "c1", buyer, NOW), /valid/);
  await assert.rejects(reserveCouponSlot(fakeTx(cp({ expiresAt: ago(1000) }), []).tx, "c1", buyer, NOW), /valid/);
});
