import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { priceOrder, calcShipping, MIN_PAYABLE_PAISE, FREE_SHIPPING_ABOVE_PAISE, SHIPPING_FLAT_PAISE } from "../lib/constants";
import { checkoutSchema, verifySchema, customerSchema } from "../lib/validators";
import { hmacHex, safeEqual, verifyPaymentSignature, verifyWebhookSignature } from "../lib/signatures";
import { createToken, verifyToken, passwordMatches, authConfigured, constEq } from "../lib/session";
import { describeError, AppError, TimeoutError, isFrameworkSignal } from "../lib/errors";
import { withTimeout } from "../lib/async";
import { getEnvProblems } from "../lib/env";
import { fail, ok, zodFieldErrors } from "../lib/actionResult";

// ---------------------------------------------------------------- pricing
test("priceOrder: free shipping boundary is strictly above Rs.999", () => {
  assert.equal(calcShipping(FREE_SHIPPING_ABOVE_PAISE), SHIPPING_FLAT_PAISE);
  assert.equal(calcShipping(FREE_SHIPPING_ABOVE_PAISE + 1), 0);
});
test("priceOrder: 2% prepaid discount and total arithmetic", () => {
  const r = priceOrder(100_000, 0); // Rs.1000, free shipping
  assert.equal(r.shipping, 0);
  assert.equal(r.prepaidDiscount, 2000);
  assert.equal(r.total, 98_000);
  assert.equal(r.total, r.subtotal - r.discount + r.shipping - r.prepaidDiscount);
});
test("priceOrder: property check - never below Rs.1, never negative, always integers", () => {
  for (let i = 0; i < 5000; i++) {
    const subtotal = Math.floor(Math.random() * 5_000_000);
    const coupon = Math.floor(Math.random() * (subtotal + 100_000)); // may even exceed subtotal
    const r = priceOrder(subtotal, coupon);
    assert.ok(Number.isInteger(r.total) && Number.isInteger(r.prepaidDiscount) && Number.isInteger(r.shipping));
    assert.ok(r.prepaidDiscount >= 0 && r.shipping >= 0);
    if (subtotal >= MIN_PAYABLE_PAISE && coupon <= subtotal - MIN_PAYABLE_PAISE) assert.ok(r.total >= MIN_PAYABLE_PAISE, `total ${r.total} for ${subtotal}/${coupon}`);
  }
});

// ---------------------------------------------------------------- validation
const cust = { customerName: "Asha K", email: "A@B.com", phone: "9876543210", addressLine1: "12 MG Road", city: "Chennai", state: "TN", pincode: "600001" };
test("checkoutSchema rejects tampered quantities", () => {
  for (const quantity of [0, -1, 11, 1.5, "2" as unknown as number, NaN]) {
    const r = checkoutSchema.safeParse({ customer: cust, items: [{ productId: "p1", quantity }] });
    assert.equal(r.success, false, `quantity ${String(quantity)} must be rejected`);
  }
  assert.equal(checkoutSchema.safeParse({ customer: cust, items: [{ productId: "p1", quantity: 2 }] }).success, true);
});
test("checkoutSchema: empty/oversized carts rejected; client cannot inject price fields", () => {
  assert.equal(checkoutSchema.safeParse({ customer: cust, items: [] }).success, false);
  assert.equal(checkoutSchema.safeParse({ customer: cust, items: Array(51).fill({ productId: "p", quantity: 1 }) }).success, false);
  const r = checkoutSchema.parse({ customer: cust, items: [{ productId: "p1", quantity: 1, price: 1 }], total: 1, status: "PAID" } as never);
  assert.deepEqual(Object.keys(r).sort(), ["customer", "items"]);
  assert.deepEqual(Object.keys(r.items[0]).sort(), ["productId", "quantity"]);
});
test("customerSchema: phone/pincode/email rules; email lower-cased", () => {
  assert.equal(customerSchema.safeParse({ ...cust, phone: "12345" }).success, false);
  assert.equal(customerSchema.safeParse({ ...cust, pincode: "60001" }).success, false);
  assert.equal(customerSchema.safeParse({ ...cust, email: "nope" }).success, false);
  assert.equal(customerSchema.parse(cust).email, "a@b.com");
});
test("verifySchema requires all three Razorpay fields", () => {
  assert.equal(verifySchema.safeParse({ razorpay_order_id: "o", razorpay_payment_id: "p" }).success, false);
});

// ---------------------------------------------------------------- signatures
test("payment signature: valid accepted, tampered rejected, missing secret rejected", () => {
  process.env.RAZORPAY_KEY_SECRET = "sekret_key";
  const good = crypto.createHmac("sha256", "sekret_key").update("order_1|pay_1").digest("hex"); // independent computation
  assert.equal(verifyPaymentSignature("order_1", "pay_1", good), true);
  assert.equal(verifyPaymentSignature("order_1", "pay_2", good), false, "different payment id");
  assert.equal(verifyPaymentSignature("order_2", "pay_1", good), false, "different order id");
  assert.equal(verifyPaymentSignature("order_1", "pay_1", good.slice(0, -1) + (good.endsWith("0") ? "1" : "0")), false);
  assert.equal(verifyPaymentSignature("order_1", "pay_1", "short"), false);
  delete process.env.RAZORPAY_KEY_SECRET;
  assert.equal(verifyPaymentSignature("order_1", "pay_1", good), false, "no secret => never valid");
});
test("webhook signature: body tampering and missing secret rejected", () => {
  process.env.RAZORPAY_WEBHOOK_SECRET = "whsec";
  const body = '{"event":"payment.captured"}';
  const sig = hmacHex(body, "whsec");
  assert.equal(verifyWebhookSignature(body, sig), true);
  assert.equal(verifyWebhookSignature(body.replace("captured", "failed"), sig), false);
  delete process.env.RAZORPAY_WEBHOOK_SECRET;
  const spy = console.error; console.error = () => {};
  assert.equal(verifyWebhookSignature(body, sig), false);
  console.error = spy;
  assert.equal(safeEqual("a", "ab"), false);
});

// ---------------------------------------------------------------- admin session
test("admin session tokens", async () => {
  process.env.SESSION_SECRET = "s".repeat(40);
  process.env.ADMIN_PASSWORD = "correct horse battery";
  assert.equal(authConfigured(), true);
  const t = await createToken();
  assert.equal(await verifyToken(t), true);
  assert.equal(await verifyToken(undefined), false);
  assert.equal(await verifyToken("a.b.c"), false);
  const [exp, nonce, sig] = t.split(".");
  assert.equal(await verifyToken(`${Number(exp) + 1}.${nonce}.${sig}`), false, "extended expiry must break signature");
  assert.equal(await verifyToken(`${Number(exp) - 99_999_999_999}.${nonce}.${sig}`), false, "expired");
  process.env.SESSION_SECRET = "x".repeat(40);
  assert.equal(await verifyToken(t), false, "token from another secret");
  assert.equal(await passwordMatches("correct horse battery"), true);
  assert.equal(await passwordMatches("wrong"), false);
  process.env.SESSION_SECRET = "short";
  assert.equal(authConfigured(), false);
  assert.equal(await verifyToken(t), false, "unconfigured auth never authenticates");
  assert.equal(await passwordMatches("correct horse battery"), false);
  assert.equal(constEq("ab", "abc"), false);
});

// ---------------------------------------------------------------- errors
test("describeError never leaks internals", () => {
  const leaky = Object.assign(new Error("connect ECONNREFUSED 10.0.0.5:5432 password=hunter2"), { code: "P1001" });
  const d = describeError(leaky);
  assert.equal(d.status, 503);
  assert.ok(!/hunter2|10\.0\.0\.5|ECONN/.test(d.message));
  assert.equal(describeError(Object.assign(new Error("x"), { code: "P2002" })).status, 409);
  assert.equal(describeError(Object.assign(new Error("x"), { code: "P2025" })).status, 404);
  assert.equal(describeError(Object.assign(new Error("x"), { code: "P2034" })).status, 409);
  assert.equal(describeError(new TimeoutError("gateway")).status, 504);
  assert.equal(describeError(new AppError("custom", "VALIDATION", 400)).status, 400);
  const u = describeError(new Error("SELECT * FROM secrets"));
  assert.equal(u.status, 500);
  assert.ok(!/SELECT/.test(u.message));
});
test("isFrameworkSignal recognises redirect/notFound only", () => {
  assert.equal(isFrameworkSignal({ digest: "NEXT_REDIRECT;replace;/x;307;" }), true);
  assert.equal(isFrameworkSignal({ digest: "NEXT_NOT_FOUND" }), true);
  assert.equal(isFrameworkSignal(new Error("boom")), false);
  assert.equal(isFrameworkSignal(null), false);
});
test("withTimeout rejects slow work and passes fast work", async () => {
  await assert.rejects(withTimeout(new Promise((r) => setTimeout(r, 200)), 20, "slow"), TimeoutError);
  assert.equal(await withTimeout(Promise.resolve(7), 100, "fast"), 7);
});

// ---------------------------------------------------------------- env + action results
test("getEnvProblems flags missing/weak production config", () => {
  assert.ok(getEnvProblems({}).length >= 8);
  const good = {
    DATABASE_URL: "x", RAZORPAY_KEY_ID: "rzp_live_1", NEXT_PUBLIC_RAZORPAY_KEY_ID: "rzp_live_1", RAZORPAY_KEY_SECRET: "s", RAZORPAY_WEBHOOK_SECRET: "w",
    NEXT_PUBLIC_SITE_URL: "https://shop.example", SESSION_SECRET: "s".repeat(32), ADMIN_PASSWORD: "p".repeat(12), CRON_SECRET: "c".repeat(16), NODE_ENV: "production",
  };
  assert.deepEqual(getEnvProblems(good), []);
  assert.ok(getEnvProblems({ ...good, RAZORPAY_KEY_ID: "rzp_test_1" }).some((m) => /differ/.test(m)));
  assert.ok(getEnvProblems({ ...good, NEXT_PUBLIC_SITE_URL: "http://shop.example" }).some((m) => /https/.test(m)));
});
test("action result helpers", () => {
  assert.deepEqual(ok("done"), { ok: true, message: "done" });
  assert.deepEqual(fail("bad", { a: "x" }), { ok: false, message: "bad", fieldErrors: { a: "x" } });
  assert.equal("fieldErrors" in fail("bad", {}), false);
  assert.deepEqual(zodFieldErrors([{ path: ["price"], message: "A" }, { path: ["price"], message: "B" }, { path: ["name"], message: "C" }]), { price: "A", name: "C" });
});
