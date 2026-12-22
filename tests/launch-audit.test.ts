import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { applyPayment } from "../lib/orderLogic";
import { canonicalEmail } from "../lib/coupons";
import { imageSrcSet, optimizeImage } from "../lib/image";
import { ogImage } from "../lib/seo";
import { checkoutSchema } from "../lib/validators";
import { isOrderId, isOrderToken } from "../lib/orderCookie";

const nextConfig = async (env: Record<string, string | undefined>) => {
  const saved = { ...process.env };
  Object.assign(process.env, env);
  for (const k of Object.keys(env)) if (env[k] === undefined) delete process.env[k];
  try { return (await import(`../next.config.mjs?${Math.random()}`)).default; } finally { process.env = saved; }
};
type Rule = { source: string; headers: { key: string; value: string }[] };
const cspOf = (rules: Rule[]) => rules[0].headers.find((h) => h.key === "Content-Security-Policy")!.value;

test("live site: the CSP allows the tags that are switched on", async () => {
  const c = await nextConfig({ NODE_ENV: "production", VERCEL_ENV: "production", NEXT_PUBLIC_GTM_ID: "GTM-TEST", NEXT_PUBLIC_META_PIXEL_ID: "123" });
  const script = cspOf(await c.headers()).split("; ").find((d: string) => d.startsWith("script-src"))!;
  assert.match(script, /https:\/\/www\.googletagmanager\.com/);
  assert.match(script, /https:\/\/connect\.facebook\.net/);
});
test("preview deployments: tags are off and stay blocked", async () => {
  const c = await nextConfig({ NODE_ENV: "production", VERCEL_ENV: "preview" });
  assert.equal(c.env.NEXT_PUBLIC_GTM_ID, "");
  assert.equal(c.env.NEXT_PUBLIC_META_PIXEL_ID, "");
  assert.doesNotMatch(cspOf(await c.headers()), /googletagmanager|facebook/);
});
test("the day-long image cache never matches a product page or a review form", async () => {
  const c = await nextConfig({ NODE_ENV: "production" });
  const src = ((await c.headers()) as Rule[]).find((r) => r.source.startsWith("/products/"))!.source;
  const re = new RegExp("^" + src.replace(":file", "") + "$");
  assert.ok(re.test("/products/ll-sudoku.jpg"));
  assert.ok(!re.test("/products/wooden-sudoku"));
  assert.ok(!re.test("/products/wooden-sudoku/review"));
});
test("no loading.tsx sits above a page that can be missing (it would turn 404 into 200)", () => {
  for (const d of ["app/(shop)", "app/(shop)/shop", "app/(shop)/products/[slug]", "app/(shop)/learn/[slug]", "app/(shop)/category/[slug]", "app/(shop)/collections/[slug]"]) {
    assert.ok(!existsSync(`${d}/loading.tsx`), d);
  }
});
test("the root layout does not force every page to render on demand", () => {
  assert.doesNotMatch(readFileSync("app/layout.tsx", "utf8"), /force-dynamic/);
});
test("applyPayment touches products in one fixed order, whatever the cart order", async () => {
  const seen: string[] = [];
  const order = { id: "o", total: 100, status: "PENDING", couponId: null, items: [{ productId: "c", quantity: 1 }, { productId: "a", quantity: 1 }, { productId: "b", quantity: 1 }] };
  const tx = {
    order: { findUnique: async () => order, updateMany: async () => ({ count: 1 }), findUniqueOrThrow: async () => order },
    product: { updateMany: async ({ where }: { where: { id: string } }) => { seen.push(where.id); return { count: 1 }; } },
  };
  await applyPayment(tx as never, "r", "p", 100);
  assert.deepEqual(seen, ["a", "b", "c", "a", "b", "c"]);
});
test("a payment that loses the race against a cancellation is flagged for refund", async () => {
  const calls: { where: { status: unknown }; data: object }[] = [];
  const tx = { order: { findUnique: async () => ({ id: "o", total: 100, status: "PENDING" }), updateMany: async (a: (typeof calls)[0]) => { calls.push(a); return { count: a.where.status === "CANCELLED" ? 1 : 0 }; } } };
  const r = await applyPayment(tx as never, "r", "p", 100);
  assert.equal(r.outcome, "cancelled_refund_due");
  assert.deepEqual(calls[1].data, { razorpayPaymentId: "p", refundDue: true });
});
test("email aliases collapse to one address", () => {
  for (const e of ["a.b@gmail.com", "ab+x@gmail.com", "AB@googlemail.com"]) assert.equal(canonicalEmail(e), "ab@gmail.com");
  assert.equal(canonicalEmail("a.b+x@yahoo.com"), "a.b@yahoo.com");
});
test("local photos use the image optimiser at a width it accepts; other URLs are untouched", () => {
  assert.equal(optimizeImage("/products/x.jpg", 600), "/_next/image?url=%2Fproducts%2Fx.jpg&w=640&q=75");
  assert.match(imageSrcSet("/products/x.jpg", [300, 450])!, / 384w, .* 640w$/);
  assert.equal(optimizeImage("https://example.com/x.jpg", 600), "https://example.com/x.jpg");
  assert.equal(optimizeImage("https://res.cloudinary.com/c/image/upload/v1/a.jpg", 600), "https://res.cloudinary.com/c/image/upload/f_auto,q_auto,c_limit,w_600/v1/a.jpg");
});
test("shared links always have a preview image", () => assert.match(ogImage(null)[0].url, /\/opengraph-image\.png$/));
test("checkout refuses control characters instead of failing in the database", () => {
  const customer = { customerName: "A\u0000B", email: "a@b.com", phone: "9876543210", addressLine1: "12 MG Road", city: "Chennai", state: "TN", pincode: "600001" };
  assert.equal(checkoutSchema.safeParse({ customer, items: [{ productId: "p1", quantity: 1 }] }).success, false);
  assert.equal(checkoutSchema.safeParse({ customer: { ...customer, customerName: "आशा O'Neil" }, items: [{ productId: "p1", quantity: 1 }] }).success, true);
});
test("order cookie accepts only well-formed ids and tokens", () => {
  assert.ok(isOrderId("cmxz2fz6f0000im7dc5lrh9tw") && isOrderToken("90f8a83c-6d8c-4845-82c3-828af7a049e8"));
  assert.ok(!isOrderId("a;b=c") && !isOrderToken("x\r\nSet-Cookie: a=b"));
});
