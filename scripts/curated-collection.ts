/**
 * Adds the curated 20 educational toys (scripts/curated-collection-data.ts) to the store.
 *
 *   Preview, changes nothing:   npx tsx scripts/curated-collection.ts --dry-run
 *   Add as hidden drafts:       ALLOW_CURATED=yes npx tsx scripts/curated-collection.ts
 *   ...and put photos on Cloudinary instead of /public/products:   add  --cloudinary
 *
 * What it does
 *  - Adds each product as a HIDDEN DRAFT (isActive = false, stock = 0). Customers see nothing until you open it in
 *    Admin → Products, check it against the box (see the checklist this script prints), set the stock and tick Active.
 *  - Never changes or deletes anything. A product is skipped if its slug or SKU already exists, or if a product with
 *    the same name already exists, so running it twice is safe and your edits are never overwritten.
 *  - Creates any missing category (same list as prisma/seed.ts) and a hidden "The Curated 20" collection.
 *  - Photos: by default the products point at /products/ll-*.jpg, which ship with the site, so deploy this code
 *    first. With --cloudinary the photos are uploaded to your Cloudinary (shop/products) and those URLs are used.
 *
 * Prices are in paise and include GST. MRP is left empty on purpose: add it in the admin only from the MRP printed on the pack.
 */
import { readFile } from "fs/promises";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { CURATED } from "./curated-collection-data";

const DRY = process.argv.includes("--dry-run");
const USE_CLOUDINARY = process.argv.includes("--cloudinary");

if (!DRY && process.env.ALLOW_CURATED !== "yes") {
  console.error("Nothing changed. Run with --dry-run to preview, or set ALLOW_CURATED=yes to add the 20 products as hidden drafts.");
  process.exit(1);
}

const prisma = new PrismaClient();

// Same categories as prisma/seed.ts, created only if missing (existing ones are never edited).
const CATEGORIES = [
  { slug: "puzzles", name: "Puzzles & Brain Games", description: "Jigsaws, logic puzzles and brain games that build thinking skills.", sortOrder: 1 },
  { slug: "building-blocks", name: "Blocks & Construction", description: "Blocks, magnetic tiles and building sets for planning, balance and creativity.", sortOrder: 2 },
  { slug: "montessori", name: "Montessori Toys", description: "Simple, hands-on toys that encourage independent, focused play.", sortOrder: 3 },
  { slug: "stem-science", name: "STEM & Science Kits", description: "Experiments, circuits and engineering kits for curious minds.", sortOrder: 4 },
  { slug: "learning-games", name: "Letters, Numbers & Learning Games", description: "Early literacy, counting and educational games.", sortOrder: 5 },
  { slug: "pretend-play", name: "Pretend Play & Creativity", description: "Role-play sets and art supplies that spark imagination.", sortOrder: 6 },
];

const COLLECTION = {
  slug: "the-curated-20",
  name: "The Curated 20",
  tagline: "Twenty hand-picked learning toys, from first grasps to times tables.",
  description:
    "We looked at hundreds of toys and kept only twenty. Each one earns its place with a clear way to help children learn: steadier hands, sharper thinking, new words, early maths or bigger imaginations. " +
    "They are hands-on, screen-free and chosen to grow with your child from around 12 months to 10 years and beyond.",
  seoTitle: "The Curated 20 | Hand-Picked Educational Toys for Kids 0–12",
  seoDescription: "Twenty hand-picked educational toys for babies to tweens: Montessori, maths, logic, building and pretend play. Screen-free toys that help children learn through play.",
};

async function imageUrl(file: string): Promise<string> {
  const local = `/products/${file}`;
  if (!USE_CLOUDINARY || DRY) return local;
  const { uploadImage, cloudinaryConfigured } = await import("../lib/cloudinary");
  if (!cloudinaryConfigured()) throw new Error("--cloudinary was given but CLOUDINARY_URL is not set.");
  const bytes = await readFile(path.join(process.cwd(), "public", "products", file));
  return (await uploadImage(new Uint8Array(bytes), "image/jpeg", "products")).url;
}

async function main() {
  console.log(DRY ? "DRY RUN: nothing will be written.\n" : "Adding the curated 20 as hidden drafts.\n");

  if (!DRY) for (const c of CATEGORIES) await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: { ...c, isActive: true } });
  const cats = Object.fromEntries((await prisma.category.findMany({ select: { id: true, slug: true } })).map((c) => [c.slug, c.id]));

  const added: string[] = [];
  let count = 0;
  for (const p of CURATED) {
    const clash = await prisma.product.findFirst({
      where: { OR: [{ slug: p.slug }, { sku: p.sku }, { name: { equals: p.name, mode: "insensitive" } }] },
      select: { name: true, slug: true, sku: true },
    });
    if (clash) { console.log(`  skip   ${p.name}  (already in the store as "${clash.name}", /${clash.slug}${clash.sku ? `, ${clash.sku}` : ""})`); continue; }

    const { supplierCode, wholesale, imageFile, ageSource, checkBeforeLive, cat, featured, ...data } = p;
    void supplierCode; void wholesale; void ageSource; void checkBeforeLive;
    if (!DRY) {
      const image = await imageUrl(imageFile);
      const created = await prisma.product.create({
        data: { ...data, mrp: null, brand: null, image, categoryId: cats[cat] ?? null, isFeatured: !!featured, isActive: false, stock: 0 },
        select: { id: true },
      });
      added.push(created.id);
    }
    count++;
    console.log(`  ${DRY ? "would add" : "added "}  ${p.sku}  ${p.name}  ₹${(p.price / 100).toLocaleString("en-IN")}  [${cat}${cats[cat] || DRY ? "" : " (missing)"}]`);
  }

  if (!DRY && added.length) {
    const col = await prisma.collection.upsert({ where: { slug: COLLECTION.slug }, update: {}, create: { ...COLLECTION, isActive: false, showOnHome: false } });
    const ids = await prisma.product.findMany({ where: { sku: { in: CURATED.map((p) => p.sku) } }, select: { id: true, sku: true } });
    const order = new Map(CURATED.map((p, i) => [p.sku, i]));
    for (const r of ids) {
      await prisma.collectionProduct.upsert({
        where: { collectionId_productId: { collectionId: col.id, productId: r.id } }, update: {},
        create: { collectionId: col.id, productId: r.id, sortOrder: order.get(r.sku ?? "") ?? 0 },
      });
    }
  }

  console.log(`\n${DRY ? "Would add" : "Added"} ${count} product(s) as hidden drafts.`);
  console.log("\nBefore switching each one on (Admin → Products → open → check → set stock → tick Active):");
  for (const p of CURATED) console.log(`  ${p.sku} ${p.name}\n    - ${p.checkBeforeLive.join("\n    - ")}`);
  console.log(`\nThen Admin → Collections → "${COLLECTION.name}" → tick Active (and "Show on homepage" if you like).`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
