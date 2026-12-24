import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { BUNDLES, OLD_PRICES, REUSED_CODES, TOYS, singlesTotal } from "../scripts/toy-bundles-data";
import { CURATED } from "../scripts/curated-collection-data";
import { AGE_GROUPS, isSkillSlug, matchesAgeGroup } from "../lib/taxonomy";
import { contentCompleteness, parseFaqs, parseLabelled } from "../lib/productContent";
import { priceProblem } from "../lib/constants";

const ASKED = ["1263", "1279", "1282", "1296", "1298", "1059", "1067", "1074", "1094", "1106", "1115", "1120", "1128", "1153", "1156", "1214", "1216", "1232", "1253", "1001", "1005", "1009", "1004", "1015", "1025", "1026", "1028", "1046"].map((c) => `SNV0${c}`);
// Asked for, then left out after the price check: SNV01228 (50 blocks) and SNV01244 (kitchen set).
const all = [...TOYS, ...BUNDLES];

test("every requested code has exactly one listing", () => {
  assert.deepEqual([...TOYS.map((t) => t.supplierCode), ...REUSED_CODES].sort(), [...ASKED].sort());
  for (const c of REUSED_CODES) assert.ok(CURATED.some((t) => t.supplierCode === c), c);
});

test("slugs, SKUs and names are unique, also against the curated 20", () => {
  for (const key of ["slug", "sku", "name"] as const) {
    const v = [...CURATED, ...all].map((t) => t[key].toLowerCase());
    assert.equal(new Set(v).size, v.length, key);
  }
});

test("listings are complete, priced sensibly and have their photo", () => {
  for (const t of all) {
    assert.equal(contentCompleteness(t).missing.join(), "", t.name);
    assert.equal(priceProblem(t.price, null), null, t.name);
    assert.ok(t.price > t.wholesale, t.name);
    assert.ok(t.skills.every(isSkillSlug), t.name);
    assert.ok(parseLabelled(t.benefits).every((b) => b.label && b.text), t.name);
    assert.equal(parseFaqs(t.faqs).length, t.faqs.split("\n").length, `${t.name}: bad FAQ line`);
    assert.ok(t.seoTitle.length <= 60 && t.seoDescription.length <= 160, `${t.name}: ${t.seoTitle.length}/${t.seoDescription.length}`);
    assert.ok(existsSync(path.join("public", "products", t.imageFile)), t.imageFile);
  }
});

test("a toy with a 3 years+ small-parts warning is never listed for younger children", () => {
  for (const t of all) if (/under 3 years/i.test(t.safetyInfo)) assert.ok(t.ageMinMonths >= 36, t.name);
});

test("bundles: one per age, ₹1,499 to ₹2,500, cheaper than the toys one by one, and shown under the right age", () => {
  assert.deepEqual(BUNDLES.map((b) => b.ageShelf), ["0-2-years", "2-4-years", "4-6-years"]);
  for (const b of BUNDLES) {
    assert.ok(b.price >= 149900 && b.price <= 250000, b.name);
    assert.ok(b.price < singlesTotal(b), b.name);
    assert.equal(b.inTheBox.split("\n").length, b.includes.length, b.name);
    assert.ok(matchesAgeGroup(b.ageMinMonths, b.ageMaxMonths, AGE_GROUPS.find((g) => g.slug === b.ageShelf)!), b.name);
  }
});

test("bundles for under-3s hold no toy whose box says 36 months+", () => {
  const listed = [...CURATED, ...TOYS];
  for (const b of BUNDLES.filter((x) => x.ageMinMonths < 36)) for (const c of b.includes) {
    const t = listed.find((x) => x.supplierCode === c)!;
    assert.ok(!(t.ageSource === "box" && t.ageMinMonths >= 36), `${b.name}: ${t.name}`);
    // The rainbow is 3+ only because of its two loose balls, which are left out of the bundle.
    if (t.ageMinMonths > b.ageMinMonths) assert.match(b.inTheBox, /without the small balls/, `${b.name}: ${t.name}`);
  }
});

test("price check of 24 Dec 2026: every changed price went down and still covers the supplier's price", () => {
  const listed = [...CURATED, ...all];
  for (const [key, old] of Object.entries(OLD_PRICES)) {
    const t = listed.find((x) => x.supplierCode === key || x.sku === key)!;
    assert.ok(t.price < old && t.price > t.wholesale, key);
  }
});
