import { test } from "node:test";
import assert from "node:assert/strict";
import { AGE_GUIDES } from "../lib/ageGuides";
import { brandStory, business, whatsappUrl } from "../lib/business";
import { GIFT_NOTE_MAX, ON_SALE, priceProblem } from "../lib/constants";
import { buildEmail } from "../lib/emailTemplates";
import { buildWhere } from "../lib/search";
import { AGE_GROUPS, ENJOYS, SKILLS, ageFit, inAgeGroupSql, matchesAgeGroup } from "../lib/taxonomy";
import { checkoutSchema } from "../lib/validators";
import { spellName } from "../theme/theme.config";

const by = (s: string) => AGE_GROUPS.find((g) => g.slug === s)!;

test("the old spelling of the shop's name is corrected, however it is stored; the web address is not touched", () => {
  for (const v of ["Littel Leap", "LIttel Leap", " littel Leap "]) assert.equal(spellName(v), "Little Leap");
  assert.equal(spellName("Loomcraft"), "Loomcraft");
  assert.equal(spellName("https://littelleap.in"), "https://littelleap.in");
});
test("a ₹5 toy cannot be published or listed", () => {
  assert.ok(priceProblem(500, 50000)); assert.ok(priceProblem(4999)); assert.ok(priceProblem(9000, 50000), "82% off");
  assert.equal(priceProblem(39900), null); assert.equal(priceProblem(10000, 50000), null, "exactly 80% off");
  assert.equal(ON_SALE.price.gte, 5000);
  assert.ok(JSON.stringify(buildWhere({ sort: "popular", page: 1 })).includes('"price":{"gte":5000}'));
});
test("a toy belongs to an age group only when it covers part of it", () => {
  for (const f of [matchesAgeGroup, inAgeGroupSql]) {
    assert.equal(f(24, 48, by("2-4-years")), true);
    assert.equal(f(24, 48, by("4-6-years")), false, "a 2–4 toy is not a 4–6 toy");
    assert.equal(f(36, 72, by("6-8-years")), false);
    assert.equal(f(36, 96, by("6-8-years")), true);
  }
  assert.ok(ageFit(18, 48, by("2-4-years")) > ageFit(36, 96, by("2-4-years")), "closest match first");
  assert.equal(ageFit(72, 120, by("2-4-years")), 0);
});
test("every skill can finish the sentence on the toy page", () => { for (const s of SKILLS) assert.ok(ENJOYS[s.slug], s.slug); });
test("age guides: unique, complete, linked to a real age group, and short enough for search results", () => {
  assert.equal(new Set(AGE_GUIDES.map((g) => g.slug)).size, AGE_GUIDES.length);
  for (const g of AGE_GUIDES) {
    const group = by(g.group);
    assert.ok(g.years * 12 >= group.minMonths && (group.maxMonths === null || g.years * 12 < group.maxMonths), g.slug);
    assert.ok(g.seoTitle.length <= 65 && g.seoDescription.length <= 160, g.slug);
    assert.ok(g.faqs.length >= 3 && g.safety.length >= 2 && g.learning.length >= 2);
  }
});
test("no placeholder text about the founder", () => {
  assert.doesNotMatch(JSON.stringify([business.founder, brandStory]), /just trying|lorem|todo/i);
});
test("WhatsApp link uses the shop's number", () => assert.match(whatsappUrl("Hi there")!, /^https:\/\/wa\.me\/919361109264\?text=Hi%20there$/));

const customer = { customerName: "Asha", email: "a@b.com", phone: "9876543210", addressLine1: "12 MG Road", city: "Chennai", state: "TN", pincode: "600001" };
const items = [{ productId: "p1", quantity: 1 }];
test("checkout: gift message and offers are optional, limited and off by default", () => {
  assert.equal(checkoutSchema.parse({ customer, items }).marketingOptIn, undefined);
  assert.equal(checkoutSchema.parse({ customer, items, gift: { note: "Happy birthday!\nLove, Maama" } }).gift?.note, "Happy birthday!\nLove, Maama");
  assert.equal(checkoutSchema.safeParse({ customer, items, gift: { note: "x".repeat(GIFT_NOTE_MAX + 1) } }).success, false);
  assert.equal(checkoutSchema.safeParse({ customer, items, gift: { note: "a\u0000b" } }).success, false);
});
test("the confirmation email repeats the gift message, escaped", () => {
  const o = { id: "o1", accessToken: "t", orderNumber: 7, customerName: "Asha", subtotal: 1, discount: 0, prepaidDiscount: 0, shippingFee: 0, total: 1, addressLine1: "x", addressLine2: null, city: "c", state: "s", pincode: "600001", trackingCarrier: null, trackingNumber: null, items: [], giftNote: "<b>Hi</b>" };
  const env = { NEXT_PUBLIC_STORE_NAME: "LIttel Leap", NEXT_PUBLIC_SITE_URL: "https://littelleap.in" };
  const m = buildEmail("ORDER_CONFIRMED", o, env);
  assert.ok(m.html.includes("&lt;b&gt;Hi&lt;/b&gt;") && !m.html.includes("<b>Hi</b>")); assert.match(m.subject, /Little Leap$/);
  assert.ok(!buildEmail("ORDER_CONFIRMED", { ...o, giftNote: null }, env).html.includes("gift message"));
});
