/**
 * Your first 6 products, added as HIDDEN DRAFTS (isActive = false, stock = 0, placeholder photo).
 * Customers cannot see them until you open each one in Admin → Products, then:
 *   1. upload real photos, 2. check every detail against your supplier's box and price,
 *   3. set the stock, 4. tick "Active".
 *
 * Safe to run more than once: a product that already exists (same slug) is never changed, so your edits stay.
 *   Production:  ALLOW_STARTER_PRODUCTS=yes npx tsx scripts/starter-products.ts   (with production DATABASE_URL)
 *   Local:       npm run db:starter
 *
 * Prices are in paise (79900 = ₹799). Chosen around the ₹999 free-shipping line:
 * the two ₹499–₹549 learning boards bought together pass it, and the tangram is the add-on that tips a cart over.
 */
import { PrismaClient } from "@prisma/client";

if (process.env.NODE_ENV === "production" && process.env.ALLOW_STARTER_PRODUCTS !== "yes") {
  console.error("Set ALLOW_STARTER_PRODUCTS=yes to add the starter drafts to this database.");
  process.exit(1);
}

import { STARTER_PRODUCTS } from "./starter-products-data";

const prisma = new PrismaClient();
const PLACEHOLDER = "/products/coming-soon.png";

// Same categories as prisma/seed.ts, created only if missing.
const CATEGORIES = [
  { slug: "puzzles", name: "Puzzles & Brain Games", description: "Jigsaws, logic puzzles and brain games that build thinking skills.", sortOrder: 1 },
  { slug: "building-blocks", name: "Blocks & Construction", description: "Blocks, magnetic tiles and building sets for planning, balance and creativity.", sortOrder: 2 },
  { slug: "montessori", name: "Montessori Toys", description: "Simple, hands-on toys that encourage independent, focused play.", sortOrder: 3 },
  { slug: "learning-games", name: "Letters, Numbers & Learning Games", description: "Early literacy, counting and educational games.", sortOrder: 5 },
];

async function main() {
  for (const c of CATEGORIES) await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: { ...c, isActive: true } });
  const cats = Object.fromEntries((await prisma.category.findMany({ select: { id: true, slug: true } })).map((c) => [c.slug, c.id]));

  let added = 0;
  for (const p of STARTER_PRODUCTS) {
    const exists = await prisma.product.findUnique({ where: { slug: p.slug }, select: { id: true } });
    if (exists) { console.log(`  kept   ${p.name} (already exists, not changed)`); continue; }
    const { cat, featured, ...data } = p;
    await prisma.product.create({
      data: { ...data, image: PLACEHOLDER, categoryId: cats[cat] ?? null, isFeatured: !!featured, isActive: false, stock: 0, brand: null },
    });
    added++;
    console.log(`  added  ${p.name}  ₹${p.price / 100} (MRP ₹${p.mrp / 100})  [hidden draft]`);
  }
  console.log(`\n${added} draft product(s) added. Next: Admin → Products → open each one → add photos, check details, set stock, tick Active.`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
