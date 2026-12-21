import { test } from "node:test";
import assert from "node:assert/strict";
import { STARTER_PRODUCTS } from "../scripts/starter-products-data";
import { SKILLS, AGE_GROUPS, inAgeGroupSql } from "../lib/taxonomy";
import { parseFaqs } from "../lib/productContent";

const CATS = ["puzzles", "building-blocks", "montessori", "stem-science", "learning-games", "pretend-play"];

test("six starter products with unique slugs and SKUs", () => {
  assert.equal(STARTER_PRODUCTS.length, 6);
  assert.equal(new Set(STARTER_PRODUCTS.map((p) => p.slug)).size, 6);
  assert.equal(new Set(STARTER_PRODUCTS.map((p) => p.sku)).size, 6);
});

for (const p of STARTER_PRODUCTS) {
  test(`${p.name}: valid shop data`, () => {
    assert.match(p.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(CATS.includes(p.cat), "category exists");
    assert.ok(Number.isInteger(p.price) && p.price > 0 && p.price < p.mrp, "price below MRP, in paise");
    for (const s of p.skills) assert.ok(SKILLS.some((k) => k.slug === s), `skill ${s}`);
    assert.ok(AGE_GROUPS.some((g) => inAgeGroupSql(p.ageMinMonths, p.ageMaxMonths, g)), "shows on at least one age page");
    assert.equal(p.benefits.split("\n").length, 3);
    for (const line of p.playIdeas.split("\n")) assert.match(line, /^(Beginner|Advanced|With a parent|Challenge): /);
    assert.equal(parseFaqs(p.faqs).length, p.faqs.split("\n").length, "every FAQ line parses");
    assert.ok(p.seoTitle.length <= 60, `seoTitle ${p.seoTitle.length} chars`);
    assert.ok(p.seoDescription.length <= 160, `seoDescription ${p.seoDescription.length} chars`);
  });
}
