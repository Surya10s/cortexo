import test from "node:test";
import assert from "node:assert/strict";
import { classifyOffer, offerTitle, sortOffers, type Offer } from "../lib/offers";
import { parsePostalResponse, isPincode } from "../lib/pincode";

const c = { code: "WELCOME10", description: "10% off your first order", type: "PERCENT" as const, value: 10, maxDiscount: 20000, firstOrderOnly: true, perCustomerLimit: null };

test("offer title reads naturally for percent and flat coupons", () => {
  assert.equal(offerTitle(c), "10% off up to \u20B9200.00");
  assert.match(offerTitle({ type: "FLAT", value: 10000, maxDiscount: null }), /^\u20B9100\.00 off$/);
  assert.equal(offerTitle({ type: "PERCENT", value: 15, maxDiscount: null }), "15% off");
});

test("offers: usable shows the saving; min-spend shortfall is a locked hint; details-dependent is 'check'", () => {
  const ok = classifyOffer(c, { ok: true, couponId: "x", code: "WELCOME10", discount: 15000 });
  assert.equal(ok?.state, "usable"); assert.equal(ok?.discount, 15000);
  const locked = classifyOffer(c, { ok: false, error: "", reason: "min_spend", shortBy: 20000 });
  assert.equal(locked?.state, "locked"); assert.match(locked?.note ?? "", /more to unlock/);
  const check = classifyOffer(c, { ok: false, error: "", reason: "needs_details" });
  assert.equal(check?.state, "check"); assert.match(check?.note ?? "", /first orders/);
});

test("offers: expired / used-up / already-used coupons are hidden, never shown as errors", () => {
  for (const reason of ["expired", "used_up", "not_eligible", "invalid", "no_value"] as const) {
    assert.equal(classifyOffer(c, { ok: false, error: "x", reason }), null, reason);
  }
});

test("offers are sorted: biggest saving first, then 'check', then locked", () => {
  const o = (code: string, state: Offer["state"], discount?: number): Offer => ({ code, title: code, description: null, state, discount });
  const sorted = sortOffers([o("L", "locked"), o("S", "usable", 100), o("C", "check"), o("B", "usable", 900)]);
  assert.deepEqual(sorted.map((x) => x.code), ["B", "S", "C", "L"]);
});

test("pincode: validates shape", () => {
  assert.ok(isPincode("600001")); assert.ok(!isPincode("060001")); assert.ok(!isPincode("6000")); assert.ok(!isPincode("60000a"));
});

test("pincode: parses India Post responses and rejects bad ones", () => {
  assert.deepEqual(parsePostalResponse([{ Status: "Success", PostOffice: [{ District: " Chennai ", State: "Tamil Nadu" }] }]), { city: "Chennai", state: "Tamil Nadu" });
  assert.equal(parsePostalResponse([{ Status: "Error", PostOffice: null }]), null);
  assert.equal(parsePostalResponse([{ Status: "Success", PostOffice: [] }]), null);
  assert.equal(parsePostalResponse([{ Status: "Success", PostOffice: [{ District: "", State: "X" }] }]), null);
  assert.equal(parsePostalResponse("nope"), null);
  assert.equal(parsePostalResponse(null), null);
});
