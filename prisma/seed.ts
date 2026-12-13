import { PrismaClient } from "@prisma/client";
import { ARTICLES } from "./content/articles";

const prisma = new PrismaClient();

/**
 * SAFE seed: it only ever CREATES rows that are missing (update: {}), so running it against a live database never
 * overwrites products, categories, coupons or articles you have edited. It adds NO products.
 * For local demo toys use `npm run db:seed:demo` (refuses to run in production).
 */
const CATEGORIES = [
  { slug: "puzzles", name: "Puzzles & Brain Games", description: "Jigsaws, logic puzzles and brain games that build thinking skills.", sortOrder: 1 },
  { slug: "building-blocks", name: "Blocks & Construction", description: "Blocks, magnetic tiles and building sets for planning, balance and creativity.", sortOrder: 2 },
  { slug: "montessori", name: "Montessori Toys", description: "Simple, hands-on toys that encourage independent, focused play.", sortOrder: 3 },
  { slug: "stem-science", name: "STEM & Science Kits", description: "Experiments, circuits and engineering kits for curious minds.", sortOrder: 4 },
  { slug: "learning-games", name: "Letters, Numbers & Learning Games", description: "Early literacy, counting and educational games.", sortOrder: 5 },
  { slug: "pretend-play", name: "Pretend Play & Creativity", description: "Role-play sets and art supplies that spark imagination.", sortOrder: 6 },
];

async function main() {
  for (const c of CATEGORIES) await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: { ...c, isActive: true } });
  for (const a of ARTICLES) {
    const { publishedAt, ...rest } = a;
    await prisma.article.upsert({ where: { slug: a.slug }, update: {}, create: { ...rest, isPublished: true, publishedAt: new Date(publishedAt), productSlugs: [] } });
  }
  await prisma.coupon.upsert({
    where: { code: "WELCOME10" }, update: {},
    create: { code: "WELCOME10", description: "10% off your first order (max Rs.200)", type: "PERCENT", value: 10, maxDiscount: 20000, firstOrderOnly: true, isActive: true },
  });
  console.log(`Seed complete: ${CATEGORIES.length} categories, ${ARTICLES.length} guides and the WELCOME10 coupon (existing rows were left untouched).`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
