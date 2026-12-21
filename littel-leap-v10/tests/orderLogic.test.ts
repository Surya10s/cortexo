import { test } from "node:test";
import assert from "node:assert/strict";
import { applyPayment, applyStatusChange, applyStockRecheck, ALLOWED_TRANSITIONS } from "../lib/orderLogic";

// Minimal in-memory stand-in for the Prisma transaction client (only what orderLogic touches).
type Row = Record<string, any>;
function makeDb(seed: { orders: Row[]; products: Row[]; coupons?: Row[] }) {
  const orders = new Map(seed.orders.map((o) => [o.id, { ...o }]));
  const products = new Map(seed.products.map((p) => [p.id, { ...p }]));
  const coupons = new Map((seed.coupons ?? []).map((c) => [c.id, { ...c }]));
  const matches = (row: Row, where: Row) => Object.entries(where).every(([k, v]) => {
    if (v && typeof v === "object" && "in" in v) return v.in.includes(row[k]);
    if (v && typeof v === "object" && "gte" in v) return row[k] >= v.gte;
    if (v && typeof v === "object" && "gt" in v) return row[k] > v.gt;
    return row[k] === v;
  });
  const find = (where: Row) => [...orders.values()].find((o) => matches(o, where));
  const withItems = (o: Row | undefined, inc: any) => (o && inc?.items ? { ...o } : o ? { ...o } : null);
  const apply = (row: Row, data: Row) => { for (const [k, v] of Object.entries(data)) row[k] = v && typeof v === "object" && "increment" in v ? row[k] + v.increment : v && typeof v === "object" && "decrement" in v ? row[k] - v.decrement : v; };
  const tx: any = {
    order: {
      findUnique: async ({ where, include }: any) => withItems(find(where), include),
      findUniqueOrThrow: async ({ where, include }: any) => { const o = find(where); if (!o) throw new Error("not found"); return withItems(o, include); },
      updateMany: async ({ where, data }: any) => { const hit = [...orders.values()].filter((o) => matches(o, where)); hit.forEach((o) => apply(o, data)); return { count: hit.length }; },
      update: async ({ where, data, include }: any) => { const o = find(where)!; apply(o, data); return withItems(o, include); },
    },
    product: {
      updateMany: async ({ where, data }: any) => { const hit = [...products.values()].filter((p) => matches(p, where)); hit.forEach((p) => apply(p, data)); return { count: hit.length }; },
      update: async ({ where, data }: any) => { const p = products.get(where.id)!; apply(p, data); return p; },
    },
    coupon: {
      update: async ({ where, data }: any) => { const c = coupons.get(where.id)!; apply(c, data); return c; },
      updateMany: async ({ where, data }: any) => { const hit = [...coupons.values()].filter((c) => matches(c, where)); hit.forEach((c) => apply(c, data)); return { count: hit.length }; },
    },
  };
  return { tx, orders, products, coupons };
}
const order = (over: Row = {}) => ({
  id: "o1", razorpayOrderId: "rzp_o1", status: "PENDING", total: 5000, stockShort: false, refundDue: false, couponId: null, razorpayPaymentId: null,
  items: [{ productId: "p1", quantity: 2 }, { productId: "p2", quantity: 1 }], ...over,
});
const stock = (p1 = 5, p2 = 5) => [{ id: "p1", stock: p1, soldCount: 0 }, { id: "p2", stock: p2, soldCount: 0 }];

test("payment: PENDING -> PAID deducts stock once and counts the coupon once", async () => {
  const db = makeDb({ orders: [order({ couponId: "c1" })], products: stock(), coupons: [{ id: "c1", usedCount: 0 }] });
  const a = await applyPayment(db.tx, "rzp_o1", "pay_1", 5000);
  assert.equal(a.outcome, "paid");
  assert.equal(db.orders.get("o1")!.status, "PAID");
  assert.equal(db.orders.get("o1")!.razorpayPaymentId, "pay_1");
  assert.deepEqual([db.products.get("p1")!.stock, db.products.get("p2")!.stock], [3, 4]);
  assert.equal(db.coupons.get("c1")!.usedCount, 1);
  // The same event delivered again (webhook retry + client verify + order.paid + payment.captured)
  for (let i = 0; i < 3; i++) assert.equal((await applyPayment(db.tx, "rzp_o1", "pay_1", 5000)).outcome, "duplicate");
  assert.deepEqual([db.products.get("p1")!.stock, db.products.get("p2")!.stock], [3, 4], "no double deduction");
  assert.equal(db.coupons.get("c1")!.usedCount, 1, "no double coupon count");
  assert.deepEqual([db.products.get("p1")!.soldCount, db.products.get("p2")!.soldCount], [2, 1], "popularity counted once");
});
test("payment: wrong amount is NOT confirmed and is flagged for refund", async () => {
  const db = makeDb({ orders: [order()], products: stock() });
  const r = await applyPayment(db.tx, "rzp_o1", "pay_x", 100);
  assert.equal(r.outcome, "amount_mismatch");
  assert.equal(db.orders.get("o1")!.status, "PENDING");
  assert.equal(db.orders.get("o1")!.refundDue, true);
  assert.deepEqual([db.products.get("p1")!.stock], [5], "stock untouched");
});
test("payment: unknown order is ignored", async () => {
  const db = makeDb({ orders: [order()], products: stock() });
  assert.equal((await applyPayment(db.tx, "nope", "pay", 1)).outcome, "not_found");
});
test("payment: arriving for a CANCELLED order records refundDue, never resurrects it", async () => {
  const db = makeDb({ orders: [order({ status: "CANCELLED" })], products: stock() });
  assert.equal((await applyPayment(db.tx, "rzp_o1", "pay_late", 5000)).outcome, "cancelled_refund_due");
  const o = db.orders.get("o1")!;
  assert.deepEqual([o.status, o.refundDue, o.razorpayPaymentId], ["CANCELLED", true, "pay_late"]);
  assert.equal(db.products.get("p1")!.stock, 5);
});
test("payment: FAILED order that later succeeds is recovered", async () => {
  const db = makeDb({ orders: [order({ status: "FAILED" })], products: stock() });
  assert.equal((await applyPayment(db.tx, "rzp_o1", "pay_2", 5000)).outcome, "paid");
});
test("payment: oversell protection - all-or-nothing deduction + stockShort flag", async () => {
  const db = makeDb({ orders: [order()], products: stock(5, 0) }); // p1 ok, p2 sold out
  const r = await applyPayment(db.tx, "rzp_o1", "pay_1", 5000);
  assert.equal(r.outcome, "paid");
  assert.equal(db.orders.get("o1")!.status, "PAID", "customer paid, order is never dropped");
  assert.equal(db.orders.get("o1")!.stockShort, true);
  assert.equal(db.products.get("p1")!.stock, 5, "p1 deduction rolled back");
  assert.equal(db.products.get("p2")!.stock, 0, "never negative");
});

test("status: invalid transitions rejected; PAID cannot be set by hand", async () => {
  const db = makeDb({ orders: [order({ status: "PENDING" })], products: stock() });
  assert.match((await applyStatusChange(db.tx, "o1", "PAID")).error!, /Cannot change/);
  assert.match((await applyStatusChange(db.tx, "o1", "DELIVERED")).error!, /Cannot change/);
  assert.equal((await applyStatusChange(db.tx, "missing", "CANCELLED")).error, "Order not found");
  assert.deepEqual(ALLOWED_TRANSITIONS.DELIVERED, []);
});
test("status: same-status request is a harmless no-op", async () => {
  const db = makeDb({ orders: [order({ status: "PAID" })], products: stock() });
  assert.deepEqual(await applyStatusChange(db.tx, "o1", "PAID"), { ok: true, unchanged: true });
});
test("status: cancelling a paid order restocks ONCE, reverses coupon, flags refund; repeat is harmless", async () => {
  const db = makeDb({ orders: [order({ status: "PAID", couponId: "c1" })], products: stock(3, 4), coupons: [{ id: "c1", usedCount: 1 }] });
  assert.equal((await applyStatusChange(db.tx, "o1", "CANCELLED")).ok, true);
  assert.deepEqual([db.products.get("p1")!.stock, db.products.get("p2")!.stock], [5, 5]);
  assert.equal(db.coupons.get("c1")!.usedCount, 0);
  assert.equal(db.orders.get("o1")!.refundDue, true);
  assert.deepEqual(await applyStatusChange(db.tx, "o1", "CANCELLED"), { ok: true, unchanged: true });
  assert.equal(db.products.get("p1")!.stock, 5, "no second restock");
});
test("status: cancelling a stockShort order does not restock stock that was never taken", async () => {
  const db = makeDb({ orders: [order({ status: "PAID", stockShort: true })], products: stock(3, 0) });
  await applyStatusChange(db.tx, "o1", "CANCELLED");
  assert.equal(db.products.get("p1")!.stock, 3);
});
test("status: stockShort order cannot ship; shipping saves tracking atomically", async () => {
  const db = makeDb({ orders: [order({ status: "PAID", stockShort: true })], products: stock() });
  assert.match((await applyStatusChange(db.tx, "o1", "SHIPPED")).error!, /Stock was short/);
  const db2 = makeDb({ orders: [order({ status: "PAID" })], products: stock() });
  const at = new Date();
  assert.equal((await applyStatusChange(db2.tx, "o1", "SHIPPED", { trackingCarrier: "Delhivery", trackingNumber: "T1", shippedAt: at })).ok, true);
  const o = db2.orders.get("o1")!;
  assert.deepEqual([o.status, o.trackingCarrier, o.trackingNumber, o.shippedAt], ["SHIPPED", "Delhivery", "T1", at]);
});

test("stock re-check: fails while short (flag preserved), succeeds after restock, cannot double-deduct", async () => {
  const db = makeDb({ orders: [order({ status: "PAID", stockShort: true })], products: stock(5, 0) });
  assert.match((await applyStockRecheck(db.tx, "o1")).error!, /still not enough/);
  assert.equal(db.orders.get("o1")!.stockShort, true);
  assert.equal(db.products.get("p1")!.stock, 5, "partial deduction rolled back");
  db.products.get("p2")!.stock = 3; // admin restocks
  assert.equal((await applyStockRecheck(db.tx, "o1")).ok, true);
  assert.equal(db.orders.get("o1")!.stockShort, false);
  assert.deepEqual([db.products.get("p1")!.stock, db.products.get("p2")!.stock], [3, 2]);
  assert.match((await applyStockRecheck(db.tx, "o1")).error!, /does not need/);
  assert.deepEqual([db.products.get("p1")!.stock, db.products.get("p2")!.stock], [3, 2], "second click deducts nothing");
  assert.equal((await applyStatusChange(db.tx, "o1", "SHIPPED")).ok, true, "now shippable");
});
