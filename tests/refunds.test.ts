import { test } from "node:test";
import assert from "node:assert/strict";
import { canMoveRefund, mapRazorpayRefundStatus, refundProblem, refundableAmount, refundedSoFar, rupeesToPaise } from "../lib/refundLogic";

test("rupeesToPaise accepts normal amounts and rejects bad input", () => {
  assert.equal(rupeesToPaise("250"), 25000);
  assert.equal(rupeesToPaise("250.5"), 25050);
  assert.equal(rupeesToPaise("₹1,250.50"), 125050);
  assert.equal(rupeesToPaise(" 99 "), 9900);
  assert.equal(rupeesToPaise("0.01"), 1);
  for (const bad of ["", "-5", "abc", "1.234", "1e3", "12..5", "."]) assert.equal(rupeesToPaise(bad), null, bad);
});

test("failed refunds do not count; creating/pending/processed do", () => {
  const r = [
    { amount: 10000, status: "PROCESSED" as const },
    { amount: 5000, status: "FAILED" as const },
    { amount: 2000, status: "PENDING" as const },
    { amount: 1000, status: "CREATING" as const },
  ];
  assert.equal(refundedSoFar(r), 13000);
  assert.equal(refundableAmount(20000, r), 7000);
  assert.equal(refundableAmount(10000, r), 0);
});

test("refundProblem blocks over-refunds and tiny or missing amounts", () => {
  assert.equal(refundProblem(5000, 7000), null);
  assert.equal(refundProblem(7000, 7000), null);
  assert.match(refundProblem(7001, 7000)!, /more than/);
  assert.match(refundProblem(50, 7000)!, /smallest/);
  assert.match(refundProblem(null, 7000)!, /Enter/);
  assert.match(refundProblem(100, 0)!, /fully refunded/);
});

test("Razorpay statuses map and only move forward", () => {
  assert.equal(mapRazorpayRefundStatus("processed"), "PROCESSED");
  assert.equal(mapRazorpayRefundStatus("failed"), "FAILED");
  assert.equal(mapRazorpayRefundStatus("pending"), "PENDING");
  assert.equal(canMoveRefund("CREATING", "PENDING"), true);
  assert.equal(canMoveRefund("PENDING", "PROCESSED"), true);
  assert.equal(canMoveRefund("PROCESSED", "PENDING"), false);
  assert.equal(canMoveRefund("FAILED", "PENDING"), false);
});
