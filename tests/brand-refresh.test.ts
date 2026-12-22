import { test } from "node:test";
import assert from "node:assert/strict";
import { colors } from "../theme/theme.config";
import { applyPayment } from "../lib/orderLogic";
import { bisLicence, missingBusinessInfo, business } from "../lib/business";
import { photoAlt, photoKind } from "../lib/photoKinds";
import { purchasePayload } from "../lib/metaCapi";
import { formatINR } from "../lib/constants";

const lum = (h: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test("every text colour is readable on every background it is used on (WCAG AA, 4.5:1)", () => {
  const c = colors;
  for (const bg of ["canvas", "surface", "surfaceAlt", "accent", "mint", "sky", "butter", "blush"] as const)
    for (const t of ["ink", "inkSoft", "primary"] as const) assert.ok(ratio(c[t], c[bg]) >= 4.5, `${t} on ${bg}: ${ratio(c[t], c[bg]).toFixed(2)}`);
  for (const bg of ["canvas", "surface", "surfaceAlt"] as const) for (const t of ["muted", "secondary", "success", "danger"] as const) assert.ok(ratio(c[t], c[bg]) >= 4.5, `${t} on ${bg}: ${ratio(c[t], c[bg]).toFixed(2)}`);
  assert.ok(ratio(c.onPrimary, c.primary) >= 4.5 && ratio(c.ink, c.sun) >= 4.5);
});
test("whole-rupee prices have no paise, others keep them", () => { assert.equal(formatINR(124900), "₹1,249"); assert.equal(formatINR(107702), "₹1,077.02"); });

const order = { id: "o", total: 100, status: "PENDING", couponId: "c", email: "a@b.com", phone: "9", items: [] };
const fakeTx = (calls: any[]) => ({ order: { findUnique: async () => order, updateMany: async (a: any) => { calls.push(a.data); return { count: 1 }; }, findUniqueOrThrow: async () => order }, coupon: { update: async () => ({}) }, product: { updateMany: async () => ({ count: 1 }) } }) as never;
test("a second payment with a one-per-customer coupon is refunded, not fulfilled", async () => {
  const calls: any[] = [];
  const r = await applyPayment(fakeTx(calls), "r", "p", 100, async () => true);
  assert.equal(r.outcome, "coupon_reused"); assert.equal(r.order, null);
  assert.deepEqual(calls, [{ status: "CANCELLED", razorpayPaymentId: "p", refundDue: true }]);
});
test("the first payment with that coupon goes through", async () => assert.equal((await applyPayment(fakeTx([]), "r", "p", 100, async () => false)).outcome, "paid"));

test("the ISI badge needs a real licence number", () => {
  assert.equal(bisLicence([["BIS licence", "CM/L-1234567"]]), "CM/L-1234567");
  for (const v of ["Yes", "Applied for", "ISI certified"]) assert.equal(bisLicence([["BIS licence", v]]), null);
  assert.equal(bisLicence([["Material", "CM/L-1234567"]]), null);
});
test("missing business details are listed, filled ones are not", () => {
  assert.ok(missingBusinessInfo(business, null).includes("Return period in days"));
  assert.ok(!missingBusinessInfo({ ...business, phone: "+91 1" }, 7).some((m) => /Phone|Return period/.test(m)));
});
test("photo types survive being saved and read back", () => { assert.equal(photoKind(photoAlt("detail", "Sudoku", 2)), "detail"); assert.equal(photoKind(photoAlt("junk", "Sudoku", 2)), null); });

test("server-side Purchase: same event ID as the Pixel, contact details only as hashes", () => {
  const h = new Headers({ "user-agent": "UA", cookie: "a=1; _fbp=fb.1.2.3", "x-real-ip": "1.2.3.4" });
  const p = purchasePayload({ id: "abc", email: "Asha@Example.com", phone: "9876543210", total: 107702, items: [{ productId: "p1", quantity: 2 }] }, h, 1_000_000);
  const e = p.data[0], raw = JSON.stringify(p);
  assert.equal(e.event_id, "order-abc"); assert.equal(e.custom_data.value, 1077.02); assert.equal(e.event_time, 1000); assert.equal(e.user_data.fbp, "fb.1.2.3");
  assert.match(e.user_data.em[0], /^[0-9a-f]{64}$/); assert.ok(!/asha|9876543210/i.test(raw));
});
