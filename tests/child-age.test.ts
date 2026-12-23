import { test } from "node:test";
import assert from "node:assert/strict";
import { ageInMonths, ageText, groupForMonths, isRealDate, nextBirthday, suitsMonths } from "../lib/childAge";

const on = (y: number, m: number, d: number) => new Date(y, m - 1, d, 15, 30);

test("age counts completed months only", () => {
  assert.equal(ageInMonths({ y: 2023, m: 12, d: 24 }, on(2026, 12, 23)), 35);
  assert.equal(ageInMonths({ y: 2023, m: 12, d: 23 }, on(2026, 12, 23)), 36);
  assert.equal(ageInMonths({ y: 2026, m: 1, d: 31 }, on(2026, 2, 28)), 1);
  assert.ok(ageInMonths({ y: 2027, m: 1, d: 5 }, on(2026, 12, 23)) < 0);
});
test("a child moves to the next age section on the birthday itself", () => {
  const born = { y: 2022, m: 6, d: 10 };
  assert.equal(groupForMonths(ageInMonths(born, on(2026, 6, 9))).slug, "2-4-years");
  assert.equal(groupForMonths(ageInMonths(born, on(2026, 6, 10))).slug, "4-6-years");
  assert.equal(groupForMonths(-2).slug, "0-2-years");
  assert.equal(groupForMonths(200).slug, "8-plus-years");
});
test("a 2-year-old is never offered a 3+ toy, although both are in the 2-4 section", () => {
  assert.equal(suitsMonths(36, 72, 30), false);
  assert.equal(suitsMonths(18, 48, 30), true);
  assert.equal(suitsMonths(72, null, 140), true);
  assert.equal(suitsMonths(null, null, 30), false);
});
test("impossible dates are refused", () => {
  assert.equal(isRealDate({ y: 2025, m: 2, d: 29 }), false);
  assert.equal(isRealDate({ y: 2024, m: 2, d: 29 }), true);
  assert.equal(isRealDate({ y: 2024, m: 4, d: 31 }), false);
});
test("birthdays: today, across new year, and 29 February", () => {
  assert.deepEqual(nextBirthday({ y: 2023, m: 12, d: 23 }, on(2026, 12, 23)), { days: 0, turning: 3 });
  assert.deepEqual(nextBirthday({ y: 2023, m: 1, d: 2 }, on(2026, 12, 23)), { days: 10, turning: 4 });
  assert.deepEqual(nextBirthday({ y: 2024, m: 2, d: 29 }, on(2027, 2, 27)), { days: 1, turning: 3 });
});
test("ages read naturally", () => {
  assert.equal(ageText(0), "less than a month"); assert.equal(ageText(12), "1 year"); assert.equal(ageText(38), "3 years 2 months"); assert.equal(ageText(13), "1 year 1 month");
});
