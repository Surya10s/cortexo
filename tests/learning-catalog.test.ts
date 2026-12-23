import { test } from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import React, { createElement } from "react";
(globalThis as { React?: typeof React }).React = React; // tsx compiles JSX with the classic runtime; Next uses the automatic one
import { AGE_GROUPS, ageLabel, matchesAgeGroup, ageGroupWhere, skillBySlug } from "../lib/taxonomy";
import { parseFaqs, parseLabelled, parseSteps, parseVideo, parseList, contentCompleteness } from "../lib/productContent";
import { ageFromQuery, buildOrderBy, buildWhere, tokenize } from "../lib/search";
import { parseListingParams, toQuery } from "../lib/listingParams";
import { clip, listingSeo, productLd } from "../lib/seo";
import { Markdown, extractHeadings, parseBlocks } from "../lib/markdown";
import { returnDays } from "../lib/business";
import { similarityScore } from "../lib/data";

// ------------------------------------------------------------------ taxonomy
test("ageLabel formats months and years", () => {
  assert.equal(ageLabel(24, 48), "2–4 years");
  assert.equal(ageLabel(6, 18), "6–18 months");
  assert.equal(ageLabel(18, 48), "18 months–4 years");
  assert.equal(ageLabel(36, null), "3 years+");
  assert.equal(ageLabel(9, null), "9 months+");
  assert.equal(ageLabel(null, 36), "Up to 3 years");
  assert.equal(ageLabel(null, null), null);
});

test("age groups: a toy matches every band its range overlaps, and nothing without an age", () => {
  const by = (s: string) => AGE_GROUPS.find((g) => g.slug === s)!;
  assert.equal(matchesAgeGroup(24, 48, by("2-4-years")), true);
  assert.equal(matchesAgeGroup(24, 48, by("0-2-years")), false, "starts exactly where 0-2 ends");
  assert.equal(matchesAgeGroup(12, 36, by("0-2-years")), true);
  assert.equal(matchesAgeGroup(12, 36, by("2-4-years")), true);
  assert.equal(matchesAgeGroup(96, null, by("8-plus-years")), true);
  assert.equal(matchesAgeGroup(60, null, by("8-plus-years")), true, "no upper limit reaches 8+");
  assert.equal(matchesAgeGroup(null, null, by("2-4-years")), false);
  assert.ok(ageGroupWhere(by("2-4-years")).AND.length === 3);
});

// ------------------------------------------------------------------ content parsers
test("content parsers", () => {
  assert.deepEqual(parseSteps("1. First\n2) Second\n\nThird"), ["First", "Second", "Third"]);
  assert.deepEqual(parseLabelled("Beginner: Stack them\nJust a line"), [{ label: "Beginner", text: "Stack them" }, { label: "", text: "Just a line" }]);
  assert.deepEqual(parseLabelled("Time: 10:30 is fine"), [{ label: "Time", text: "10:30 is fine" }]);
  assert.deepEqual(parseFaqs("Is it safe? | Yes, from 3.\nbad line\n| no question"), [{ q: "Is it safe?", a: "Yes, from 3." }]);
  assert.deepEqual(parseList("- a\n* b\nc"), ["a", "b", "c"]);
});

test("video: only YouTube or https mp4/webm are accepted", () => {
  assert.deepEqual(parseVideo("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), { kind: "youtube", id: "dQw4w9WgXcQ" });
  assert.deepEqual(parseVideo("https://youtu.be/dQw4w9WgXcQ?t=3"), { kind: "youtube", id: "dQw4w9WgXcQ" });
  assert.deepEqual(parseVideo("https://cdn.example.com/a/b.mp4"), { kind: "file", url: "https://cdn.example.com/a/b.mp4" });
  for (const bad of ["javascript:alert(1)", "http://example.com/a.mp4", "https://evil.com/page.html", "https://youtube.com.evil.com/watch?v=dQw4w9WgXcQ", "", null]) assert.equal(parseVideo(bad as string), null, String(bad));
});

test("content completeness counts filled sections", () => {
  const empty = { ageMinMonths: null, ageMaxMonths: null, skills: [], benefits: null, howToPlay: null, playIdeas: null, inTheBox: null, safetyInfo: null, faqs: null, seoDescription: null };
  assert.equal(contentCompleteness(empty).done, 0);
  const full = { ageMinMonths: 12, ageMaxMonths: null, skills: ["stem"], benefits: "A: b", howToPlay: "x", playIdeas: "B: c", inTheBox: "y", safetyInfo: "z", faqs: "q | a", seoDescription: "d" };
  assert.deepEqual(contentCompleteness(full), { done: 9, total: 9, missing: [] });
});

// ------------------------------------------------------------------ search
test("search: tokenizing drops filler words and caps length", () => {
  assert.deepEqual(tokenize("Best toys for 3 year old kids puzzle"), ["3", "puzzle"]);
  assert.equal(tokenize("a b c d e f g h").length, 5);
  assert.equal(ageFromQuery("toys for 3 year old"), 36);
  assert.equal(ageFromQuery("5+ puzzle"), 60);
  assert.equal(ageFromQuery("lego 2000"), null);
  assert.equal(ageFromQuery("99 years"), null);
});

test("search: where clause validates inputs and ANDs every word", () => {
  const w = JSON.stringify(buildWhere({ q: "wooden puzzle", sort: "popular", page: 1, skills: ["stem", "not-a-skill"], age: "2-4-years", inStock: true, minRating: 4 }));
  assert.ok(w.includes('"isActive":true') && w.includes('"hasSome":["stem"]') && !w.includes("not-a-skill"));
  assert.ok(w.includes('"stock":{"gt":0}') && w.includes('"avgRating":{"gte":4}'));
  assert.equal((w.match(/"sku":\{"contains"/g) ?? []).length, 2, "one OR-group per word");
  assert.ok(!JSON.stringify(buildWhere({ sort: "new", page: 1, age: "bogus" })).includes("ageMinMonths"));
  assert.deepEqual(buildOrderBy("price_asc")[0], { price: "asc" });
});

test("listing params: junk is dropped, prices converted, page capped", () => {
  const f = parseListingParams({ sort: "evil", page: "99999", age: "nope", skill: ["stem", "x", "creativity"], min: "500", max: "100", rating: "9", inStock: "1", category: "ghost" }, new Set(["real"]));
  assert.equal(f.sort, "popular"); assert.equal(f.page, 500); assert.equal(f.age, undefined);
  assert.deepEqual(f.skills, ["stem", "creativity"]); assert.deepEqual([f.min, f.max], [10000, 50000]);
  assert.equal(f.minRating, undefined); assert.equal(f.inStock, true); assert.equal(f.category, undefined);
  assert.equal(parseListingParams({ category: "real" }, new Set(["real"])).category, "real");
  assert.equal(parseListingParams({ q: "x".repeat(200) }).q!.length, 60);
});

test("listing query round-trips and removes one filter at a time", () => {
  const f = parseListingParams({ q: "blocks", skill: ["stem", "creativity"], min: "100", sort: "new" });
  assert.equal(toQuery(f), "?q=blocks&skill=stem&skill=creativity&sort=new&min=100");
  assert.ok(!toQuery(f, {}, { key: "skill", value: "stem" }).includes("skill=stem"));
  assert.ok(toQuery(f, {}, { key: "skill", value: "stem" }).includes("skill=creativity"));
  assert.ok(!toQuery(f, {}, { key: "price" }).includes("min="));
  assert.equal(toQuery({ sort: "popular", page: 1 }), "");
  assert.equal(toQuery({ sort: "popular", page: 3 }), "?page=3");
});

// ------------------------------------------------------------------ SEO
test("SEO: clean listing pages are indexable, filtered/search variants are noindex with a clean canonical", () => {
  assert.deepEqual(listingSeo("/age/2-4-years", {}).robots, { index: true, follow: true });
  assert.deepEqual(listingSeo("/shop", { sort: "price_asc" }).robots, { index: false, follow: true });
  assert.deepEqual(listingSeo("/shop", { q: "a" }).robots, { index: false, follow: true });
  assert.deepEqual(listingSeo("/shop", { skill: "stem" }).robots, { index: false, follow: true });
  assert.equal(listingSeo("/shop", { min: "10" }).alternates?.canonical, "/shop");
  assert.equal(listingSeo("/shop", { page: "2" }).alternates?.canonical, "/shop?page=2");
  assert.deepEqual(listingSeo("/shop", { page: "2" }).robots, { index: true, follow: true });
  assert.deepEqual(listingSeo("/shop", { sort: "popular" }).robots, { index: true, follow: true });
});

test("clip shortens at a word boundary", () => {
  assert.equal(clip("short text"), "short text");
  const c = clip("word ".repeat(80), 60);
  assert.ok(c.length <= 60 && c.endsWith("…"));
});

const baseLd = { slug: "s", name: "N", description: "D", images: ["/a.jpg"], price: 59900, inStock: true, avgRating: 0, reviewCount: 0, freeShippingAbove: 99900, shippingFlat: 5000, reviews: [] };
test("JSON-LD: no rating or reviews unless real reviews exist", () => {
  const none = productLd(baseLd) as Record<string, unknown>;
  assert.equal(none.aggregateRating, undefined); assert.equal(none.review, undefined);
  const withR = productLd({ ...baseLd, avgRating: 4.5, reviewCount: 2, reviews: [{ authorName: "A", rating: 5, body: "great", createdAt: "2026-01-02T00:00:00Z" }] }) as any;
  assert.equal(withR.aggregateRating.reviewCount, 2); assert.equal(withR.review.length, 1);
});

test("JSON-LD: price, availability, shipping and age audience", () => {
  const ld = productLd({ ...baseLd, inStock: false, ageMinMonths: 18, ageMaxMonths: 48 }) as any;
  assert.equal(ld.offers.price, "599.00"); assert.equal(ld.offers.priceCurrency, "INR");
  assert.equal(ld.offers.availability, "https://schema.org/OutOfStock");
  assert.equal(ld.offers.shippingDetails.shippingRate.value, "50.00");
  assert.equal((productLd({ ...baseLd, price: 150000 }) as any).offers.shippingDetails.shippingRate.value, "0.00");
  assert.deepEqual([ld.audience.suggestedMinAge, ld.audience.suggestedMaxAge], [1.5, 4]);
  assert.equal(ld.offers.hasMerchantReturnPolicy?.merchantReturnDays ?? null, returnDays(), "the return window is the shop's real one");
});

// ------------------------------------------------------------------ markdown safety
test("markdown: renders structure and refuses unsafe links / raw HTML", () => {
  const md = "## Title\n\nHello **bold** and [ok](/age/2-4-years) and [bad](javascript:alert(1)) and [ext](https://x.com).\n\n- one\n- two\n\n1. a\n2. b\n\n> note\n\n<script>alert(1)</script>";
  const html = renderToStaticMarkup(createElement(Markdown, { source: md }));
  assert.ok(html.includes("<h2") && html.includes("<strong>bold</strong>") && html.includes('href="/age/2-4-years"'));
  assert.ok(html.includes('rel="noopener noreferrer nofollow"'));
  assert.ok(!html.includes("javascript:") && !html.includes("<script"), html);
  assert.ok(html.includes("&lt;script&gt;"));
  assert.deepEqual(parseBlocks("a\nb\n\nc").map((b) => b.t), ["p", "p"]);
  assert.deepEqual(extractHeadings("## One Two\ntext\n### skip\n## Three"), [{ id: "one-two", text: "One Two" }, { id: "three", text: "Three" }]);
  assert.ok(!renderToStaticMarkup(createElement(Markdown, { source: "[x](//evil.com)" })).includes("href"));
});

// ------------------------------------------------------------------ recommendations
test("similarity: same category and shared skills outrank unrelated toys", () => {
  const base = { categoryId: "c1", skills: ["stem", "creativity"], ageMinMonths: 36, ageMaxMonths: 72 };
  const close = similarityScore(base, { categoryId: "c1", skills: ["stem"], ageMinMonths: 48, ageMaxMonths: 84 });
  const far = similarityScore(base, { categoryId: "c2", skills: [], ageMinMonths: 6, ageMaxMonths: 12 });
  assert.ok(close > far); assert.equal(far, 0);
  assert.equal(skillBySlug("stem")?.label, "STEM & science");
});
