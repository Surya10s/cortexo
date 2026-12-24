/**
 * Adds the toys in scripts/toy-bundles-data.ts and the three gift bundles by age (up to 2, 2-4, 4-6 years) to the store.
 *
 *   Preview, changes nothing:        npx tsx scripts/toy-bundles.ts
 *   Add, photos on Cloudinary:       npx tsx scripts/toy-bundles.ts --apply --cloudinary
 *   Add, photos from /public:        npx tsx scripts/toy-bundles.ts --apply        (deploy this code first)
 *   (Works the same in PowerShell, cmd and bash.)
 *
 * What it does
 *  - Adds every toy and bundle as a HIDDEN DRAFT (isActive = false, stock = 0). Customers see nothing until you tick Active.
 *  - SNV01001, SNV01004 and SNV01216 already have listings in the Curated 20. If they are in the store they are kept, and extra
 *    photos are added only when they have no gallery yet. If they are missing, they are added from that list.
 *  - Creates a hidden "Gift Bundles" category and the "Gift Bundles by Age" collection. The collection shows on the homepage by itself as soon
 *    as one bundle is live, and stays out of sight until then.
 *  - Already in the store? It is kept. Only its price is lowered to the new one, and only while it still has the first price we gave it
 *    (OLD_PRICES). A bundle that is still a hidden draft also gets the new texts. Nothing is deleted, and running it twice is safe.
 */
import { readFile, access } from "fs/promises";
import path from "path";
import { PrismaClient } from "@prisma/client";
import { GIFT_COLLECTION } from "../lib/banners";
import { CURATED, type Curated } from "./curated-collection-data";
import { BUNDLES, OLD_PRICES, REUSED_CODES, TOYS, rupees } from "./toy-bundles-data";

const APPLY = process.argv.includes("--apply");
const USE_CLOUDINARY = process.argv.includes("--cloudinary");
const prisma = new PrismaClient();

const BUNDLE_CATEGORY = {
  slug: "gift-bundles", name: "Gift Bundles", sortOrder: 0,
  description: "Ready-made gifts: toys chosen for one age, at a lower price than buying each toy on its own.",
};
const CATEGORIES = [
  { slug: "puzzles", name: "Puzzles & Brain Games", description: "Jigsaws, logic puzzles and brain games that build thinking skills.", sortOrder: 1 },
  { slug: "building-blocks", name: "Blocks & Construction", description: "Blocks, magnetic tiles and building sets for planning, balance and creativity.", sortOrder: 2 },
  { slug: "montessori", name: "Montessori Toys", description: "Simple, hands-on toys that encourage independent, focused play.", sortOrder: 3 },
  { slug: "stem-science", name: "STEM & Science Kits", description: "Experiments, circuits and engineering kits for curious minds.", sortOrder: 4 },
  { slug: "learning-games", name: "Letters, Numbers & Learning Games", description: "Early literacy, counting and educational games.", sortOrder: 5 },
  { slug: "pretend-play", name: "Pretend Play & Creativity", description: "Role-play sets and art supplies that spark imagination.", sortOrder: 6 },
];
const COLLECTION = {
  slug: GIFT_COLLECTION, name: "Gift Bundles by Age", tagline: "Pick their age. The gift is ready.",
  description: "For a birthday, a new arrival or just because. Each bundle brings together four or five toys that suit one age and play well together, for less than buying them one by one. Add your message at checkout and we put it in the parcel on a card, free.",
  image: "/products/tb-bundle-2-4-1.jpg", imageAlt: "Wooden toy bundle with blocks, rainbow arches, xylophone and family dolls",
  seoTitle: "Toy Gift Bundles for Kids by Age | 0–6 Years",
  seoDescription: "Birthday gift bundles for babies, toddlers and preschoolers. Four or five toys chosen by age, with a free gift message.",
};

/** Extra photos for the three toys that already have a listing. */
const REUSED_PHOTOS: Record<string, string> = { SNV01001: "tb-wooden-tool-kit-box", SNV01004: "tb-city-building-blocks", SNV01216: "tb-nuts-bolts-39" };

const exists = (file: string) => access(path.join(process.cwd(), "public", "products", file)).then(() => true, () => false);

const uploaded = new Map<string, string>();
async function imageUrl(file: string): Promise<string> {
  const local = `/products/${file}`;
  if (!USE_CLOUDINARY || !APPLY) return local;
  const known = uploaded.get(file);
  if (known) return known;
  const { uploadImage } = await import("../lib/cloudinary");
  const bytes = await readFile(path.join(process.cwd(), "public", "products", file));
  const { url } = await uploadImage(new Uint8Array(bytes), "image/jpeg", "products");
  uploaded.set(file, url);
  return url;
}

/** Gallery after the main photo. "Close-up: " and "In the box: " are labels the shop shows on the photo (lib/photoKinds.ts). */
async function gallery(base: string, name: string, isBundle: boolean): Promise<{ file: string; alt: string }[]> {
  const all = isBundle
    ? [{ file: `${base}-2.jpg`, alt: `In the box: ${name}` }, { file: `${base}-3.jpg`, alt: `${name}: what it helps practise` }, { file: `${base}-4.jpg`, alt: `${name}: ways to play` }]
    : [{ file: `${base}-3.jpg`, alt: `Close-up: ${name}` }, { file: `${base}-2.jpg`, alt: `${name}: what it helps practise` }, { file: `${base}-4.jpg`, alt: `${name}: ways to play` }];
  const there = await Promise.all(all.map((g) => exists(g.file)));
  return all.filter((_, i) => there[i]);
}
const imageRows = async (g: { file: string; alt: string }[]) => {
  const rows: { url: string; alt: string; sortOrder: number }[] = [];
  for (const [i, x] of g.entries()) rows.push({ url: await imageUrl(x.file), alt: x.alt, sortOrder: i });
  return rows;
};

type Item = { toy: Curated; base: string; isBundle: boolean };

async function main() {
  console.log(APPLY ? "Adding toys and bundles as hidden drafts.\n" : "PREVIEW: nothing will be written.\n");
  if (APPLY && USE_CLOUDINARY) {
    const { cloudinaryConfigured } = await import("../lib/cloudinary");
    if (!cloudinaryConfigured()) throw new Error("--cloudinary was given but CLOUDINARY_URL is not set in .env. Nothing was changed.");
  }

  const items: Item[] = [
    ...CURATED.filter((c) => REUSED_CODES.includes(c.supplierCode)).map((toy) => ({ toy, base: REUSED_PHOTOS[toy.supplierCode], isBundle: false })),
    // In two bundles and repriced, so they are needed in the store too. They come from the Curated 20 with their own photo.
    ...CURATED.filter((c) => c.supplierCode in OLD_PRICES && !REUSED_CODES.includes(c.supplierCode)).map((toy) => ({ toy, base: toy.imageFile.replace(/\.jpg$/, ""), isBundle: false })),
    ...TOYS.map((toy) => ({ toy: toy as Curated, base: toy.imageFile.replace(/-1\.jpg$/, ""), isBundle: false })),
    // Youngest bundle last, so it is the newest and lists first.
    ...[...BUNDLES].reverse().map((toy) => ({ toy: toy as Curated, base: toy.imageFile.replace(/-1\.jpg$/, ""), isBundle: true })),
  ];
  const noPhoto: string[] = [];
  for (const i of items) if (!(await exists(i.toy.imageFile))) noPhoto.push(i.toy.imageFile);
  if (noPhoto.length) throw new Error(`Photos missing from public/products: ${noPhoto.join(", ")}. Nothing was changed.`);

  if (APPLY) {
    // The first version of this script used the "toy-bundles" names. Rename them if they are still there.
    await prisma.category.updateMany({ where: { slug: "toy-bundles" }, data: { slug: BUNDLE_CATEGORY.slug, name: BUNDLE_CATEGORY.name, description: BUNDLE_CATEGORY.description } });
    await prisma.collection.updateMany({ where: { slug: "toy-bundles-by-age" }, data: { ...COLLECTION, image: undefined, isActive: true, showOnHome: true } });
    for (const c of CATEGORIES) await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: { ...c, isActive: true } });
    await prisma.category.upsert({ where: { slug: BUNDLE_CATEGORY.slug }, update: {}, create: { ...BUNDLE_CATEGORY, isActive: false } });
  }
  const cats = new Map((await prisma.category.findMany({ select: { id: true, slug: true } })).map((c) => [c.slug, c.id]));

  let added = 0, kept = 0, repriced = 0;
  for (const { toy, base, isBundle } of items) {
    const photos = await gallery(base, toy.name, isBundle);
    const clash = await prisma.product.findFirst({
      where: { OR: [{ slug: toy.slug }, { sku: toy.sku }, { name: { equals: toy.name, mode: "insensitive" } }] },
      select: { id: true, name: true, sku: true, slug: true, price: true, isActive: true, stock: true, _count: { select: { images: true } } },
    });
    if (clash) {
      kept++;
      const addPhotos = REUSED_CODES.includes(toy.supplierCode) && clash.slug === toy.slug && clash._count.images === 0 && photos.length > 0;
      if (addPhotos && APPLY) {
        const rows = await imageRows(photos);
        await prisma.productImage.createMany({ data: rows.map((r) => ({ ...r, productId: clash.id })) });
      }
      const reprice = clash.sku === toy.sku && clash.price !== toy.price && clash.price === (OLD_PRICES[toy.supplierCode] ?? OLD_PRICES[toy.sku]);
      if (reprice) {
        repriced++;
        // A bundle nobody has opened yet also gets its new name, texts and category. A live one only gets the new price and the matching price lines.
        const draft = isBundle && !clash.isActive && clash.stock === 0;
        if (APPLY) await prisma.product.update({
          where: { id: clash.id },
          data: {
            price: toy.price,
            ...(isBundle ? { specs: toy.specs } : {}),
            ...(draft ? { name: toy.name, faqs: toy.faqs, seoTitle: toy.seoTitle, seoDescription: toy.seoDescription, categoryId: cats.get(toy.cat) ?? null } : {}),
          },
        });
      }
      const notes = ["already in the store"];
      if (reprice) notes.push(`price ${rupees(clash.price)} ${APPLY ? "lowered" : "would be lowered"} to ${rupees(toy.price)}`);
      else if (clash.sku === toy.sku && clash.price !== toy.price) notes.push(`you changed the price to ${rupees(clash.price)}, so it stays (new list price is ${rupees(toy.price)})`);
      if (addPhotos) notes.push(`${photos.length} photos ${APPLY ? "added" : "would be added"}`);
      console.log(`  keep       ${clash.sku ?? "no SKU"}  ${clash.name}  (${notes.join("; ")})`);
      continue;
    }

    if (APPLY) {
      const image = await imageUrl(toy.imageFile);
      const rows = await imageRows(photos);
      await prisma.product.create({
        data: {
          slug: toy.slug, sku: toy.sku, name: toy.name, price: toy.price, mrp: null, brand: null, image, imageAlt: toy.imageAlt,
          shortDescription: toy.shortDescription, description: toy.description, specs: toy.specs, benefits: toy.benefits, howToPlay: toy.howToPlay,
          playIdeas: toy.playIdeas, inTheBox: toy.inTheBox, safetyInfo: toy.safetyInfo, materials: toy.materials, faqs: toy.faqs,
          ageMinMonths: toy.ageMinMonths, ageMaxMonths: toy.ageMaxMonths, skills: toy.skills, seoTitle: toy.seoTitle, seoDescription: toy.seoDescription,
          categoryId: cats.get(toy.cat) ?? null, isFeatured: !!toy.featured, isActive: false, stock: 0,
          images: { create: rows },
        },
      });
    }
    added++;
    console.log(`  ${APPLY ? "added     " : "would add "} ${toy.sku}  ${toy.name}  ${rupees(toy.price)}  (${photos.length + 1} photos)`);
  }

  if (APPLY) {
    const image = await imageUrl("tb-bundle-2-4-1.jpg");
    const col = await prisma.collection.upsert({ where: { slug: COLLECTION.slug }, update: {}, create: { ...COLLECTION, image, isActive: true, showOnHome: true } });
    const rows = await prisma.product.findMany({ where: { sku: { in: BUNDLES.map((b) => b.sku) } }, select: { id: true, sku: true } });
    for (const r of rows) {
      await prisma.collectionProduct.upsert({
        where: { collectionId_productId: { collectionId: col.id, productId: r.id } }, update: {},
        create: { collectionId: col.id, productId: r.id, sortOrder: BUNDLES.findIndex((b) => b.sku === r.sku) },
      });
    }
  }

  console.log(`\n${APPLY ? "Added" : "Would add"} ${added}, already in the store ${kept}, prices ${APPLY ? "lowered" : "to lower"} ${repriced}.`);
  console.log("\nCheck before you switch each one on (Admin > Products > open > set stock > tick Active):");
  for (const { toy } of items) console.log(`  ${toy.sku}  ${toy.name}\n    - ${toy.checkBeforeLive.join("\n    - ")}`);
  console.log(`\nThen tick Active on Admin > Categories > "${BUNDLE_CATEGORY.name}". The homepage section appears by itself once a bundle is live.`);
  if (!APPLY) console.log("\nTo add them:  npx tsx scripts/toy-bundles.ts --apply --cloudinary");
}

main()
  .catch((e) => { console.error(e instanceof Error ? e.message : e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
