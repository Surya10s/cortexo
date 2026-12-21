/**
 * LOCAL / STAGING ONLY. Adds a few sample toys (with complete learning content) so you can see every storefront
 * section working. These are NOT your real products, so never run this against production data.
 *   ALLOW_DEMO_DATA=yes npm run db:seed:demo
 */
import { PrismaClient } from "@prisma/client";

if (process.env.NODE_ENV === "production" || process.env.ALLOW_DEMO_DATA !== "yes") {
  console.error("Refusing to add demo products. Set ALLOW_DEMO_DATA=yes (and never use a production database).");
  process.exit(1);
}
const prisma = new PrismaClient();

const toys = [
  {
    slug: "demo-wooden-stacking-rings", name: "Wooden Stacking Rings", cat: "montessori", price: 59900, mrp: 79900, stock: 25, img: "/products/product-1.jpg",
    ageMinMonths: 12, ageMaxMonths: 36, skills: ["fine-motor", "problem-solving"],
    shortDescription: "Seven smooth, colourful rings that stack from largest to smallest.",
    description: "A classic stacking toy for first builders. Each ring is a different size, so children discover which piece comes next by trying, comparing and adjusting.\n\nThe rounded edges and chunky rings are easy for small hands to hold.",
    benefits: "Fine motor skills: Grasping, lifting and placing rings strengthens little hands.\nProblem solving: Children work out the size order by trying and trying again.\nHand-eye coordination: Guiding each ring onto the pole needs focus and a steady hand.",
    howToPlay: "Lay out all the rings and the base.\nLet your child pick up one ring and explore it.\nShow how a ring slides onto the pole.\nStack until the rings are all on.",
    playIdeas: "Beginner: Stack in any order and talk about the colours.\nAdvanced: Order rings from biggest to smallest.\nWith a parent: Take turns choosing the next ring.\nChallenge: Stack with eyes closed and count the rings.",
    inTheBox: "7 wooden rings\n1 wooden base with pole", safetyInfo: "Suitable from 12 months. Check regularly for damage and stop use if any part breaks. Adult supervision recommended.",
    materials: "Beechwood, water-based paint", dimensions: "15 × 15 × 20 cm",
    faqs: "Is it safe for a one-year-old? | It is designed for ages 12 months and up. The rings are large, but always supervise play.\nHow do I clean it? | Wipe with a damp cloth and dry. Do not soak.",
    imageAlt: "Seven colourful wooden rings stacked on a wooden pole",
  },
  {
    slug: "demo-shape-sorter-cube", name: "Shape Sorter Cube", cat: "learning-games", price: 79900, mrp: null, stock: 3, img: "/products/product-2.jpg",
    ageMinMonths: 18, ageMaxMonths: 48, skills: ["problem-solving", "logical-thinking", "numeracy"],
    shortDescription: "Twelve shapes to match to the right opening.",
    description: "Matching shapes to holes is one of the first puzzles a child can solve alone. This cube has six different openings and twelve chunky shapes.",
    benefits: "Logical thinking: Children match what they see to the right opening.\nEarly maths: Naming shapes and counting pieces comes naturally.",
    howToPlay: "Tip out the shapes.\nHold up one shape and ask where it might go.\nTry it and see.", playIdeas: "Beginner: Drop shapes through the largest hole.\nChallenge: Sort the shapes by colour first.",
    inTheBox: "1 cube\n12 shapes", safetyInfo: "For ages 18 months and over. Supervise play.", materials: "Food-safe plastic", dimensions: "12 × 12 × 12 cm",
    faqs: "Are the pieces too small? | Each shape is larger than a small-parts tester, but always supervise toddlers.",
    imageAlt: "A shape sorter cube with colourful shapes",
  },
  {
    slug: "demo-magnetic-building-tiles", name: "Magnetic Building Tiles Set", cat: "building-blocks", price: 249900, mrp: 299900, stock: 12, img: "/products/product-3.jpg",
    ageMinMonths: 36, ageMaxMonths: 96, skills: ["creativity", "stem", "problem-solving"],
    shortDescription: "Snap-together tiles for towers, houses and anything you imagine.",
    description: "Colourful translucent tiles connect with built-in magnets. Children build flat shapes and fold them into 3D structures.\n\nTry building near a window and watch the colours glow.",
    benefits: "Creativity: There is no right answer, so ideas can go anywhere.\nSTEM thinking: Flat shapes become cubes and pyramids, which introduces geometry.",
    howToPlay: "Spread the tiles out.\nSnap two together and notice the magnets.\nBuild a flat shape, then lift the edges to make it 3D.", playIdeas: "Beginner: Make a flat pattern.\nAdvanced: Build a house with a roof.\nWith a parent: Design a city together.",
    inTheBox: "60 magnetic tiles\n1 idea booklet", safetyInfo: "Contains small magnets. Not for children under 3. Seek medical advice if a magnet is swallowed.", materials: "ABS plastic, magnets", dimensions: "Tray: 35 × 25 × 8 cm",
    faqs: "What age is it for? | Recommended from 3 years. Younger children should not play with magnets.",
    imageAlt: "A colourful house built from magnetic tiles",
  },
  {
    slug: "demo-first-science-kit", name: "My First Science Experiments Kit", cat: "stem-science", price: 189900, mrp: null, stock: 0, img: "/products/product-4.jpg",
    ageMinMonths: 72, ageMaxMonths: 120, skills: ["stem", "logical-thinking", "memory-focus"],
    shortDescription: "Twenty guided experiments with everyday safe materials.",
    description: "Each experiment starts with a question and ends with a result you can see. Children predict, test and write down what they notice.",
    benefits: "Scientific thinking: Predicting and checking builds a habit of curiosity.\nFocus: Following the steps helps children stay with a task.",
    howToPlay: "Choose an experiment card.\nRead the question aloud.\nPredict the result.\nFollow the steps and compare.", playIdeas: "With a parent: Take turns being the scientist and the helper.\nChallenge: Change one thing and test again.",
    inTheBox: "Experiment cards\nTest tubes and tray\nSafety goggles", safetyInfo: "Adult supervision required. Contains small parts.", materials: "Plastic, paper", dimensions: "30 × 22 × 6 cm",
    faqs: "Do I need anything else? | Most experiments use items from your kitchen, and the card lists them.",
    imageAlt: "A science kit with test tubes and experiment cards",
  },
  {
    slug: "demo-wooden-alphabet-puzzle", name: "Wooden Alphabet Puzzle", cat: "puzzles", price: 69900, mrp: 89900, stock: 40, img: "/products/product-5.jpg",
    ageMinMonths: 30, ageMaxMonths: 72, skills: ["language-literacy", "fine-motor", "memory-focus"],
    shortDescription: "26 chunky letter pieces with matching pictures.",
    description: "A puzzle board with a slot for each letter. Every piece has a picture, so children link a letter with a sound and a word.",
    benefits: "Early literacy: Linking letters to pictures introduces letter sounds.\nFine motor skills: Pinching the knobs and placing pieces builds hand control.",
    howToPlay: "Start with five letters.\nSay each letter and its picture.\nSlot the piece into place.", playIdeas: "Beginner: Match letters to the board.\nAdvanced: Spell your child's name.\nChallenge: Find all the letters that start with a sound you choose.",
    inTheBox: "1 puzzle board\n26 letter pieces", safetyInfo: "Not suitable for children under 30 months. Supervise play.", materials: "Plywood, water-based paint", dimensions: "30 × 22 × 1.5 cm",
    faqs: "Does it teach reading? | It supports early letter recognition. Reading develops over time with many experiences.",
    imageAlt: "Wooden alphabet puzzle with picture letters",
  },
  {
    slug: "demo-pretend-play-kitchen-set", name: "Pretend Play Kitchen Set", cat: "pretend-play", price: 129900, mrp: null, stock: 8, img: "/products/product-6.jpg",
    ageMinMonths: 24, ageMaxMonths: 72, skills: ["creativity", "social-emotional", "language-literacy"],
    shortDescription: "Pots, pans and play food for everyday pretend cooking.",
    description: "Little chefs can serve up soup, bake pretend cakes and run a restaurant. Pretend play is a lovely way to practise real-life words and routines.",
    benefits: "Imagination: Children invent stories and roles.\nLanguage: Ordering and describing food builds vocabulary.\nSocial skills: Playing together means taking turns and sharing.",
    howToPlay: "Set out the pots and play food.\nAsk your child what is on the menu.\nTake an order and serve it.", playIdeas: "With a parent: You be the customer.\nChallenge: Follow a simple pretend recipe in order.",
    inTheBox: "2 pots\n1 pan\n12 play food pieces", safetyInfo: "For ages 2 and up. Check for small parts. Supervise play.", materials: "Plastic, wood", dimensions: "Box: 35 × 28 × 12 cm",
    faqs: "", imageAlt: "Pretend kitchen set with pots and play food",
  },
];

async function main() {
  const cats = new Map((await prisma.category.findMany()).map((c) => [c.slug, c.id]));
  for (const { cat, img, ...t } of toys) {
    await prisma.product.upsert({
      where: { slug: t.slug }, update: {},
      create: { ...t, faqs: t.faqs || null, sku: t.slug.toUpperCase(), image: img, categoryId: cats.get(cat) ?? null, isActive: true, isFeatured: ["demo-wooden-stacking-rings", "demo-magnetic-building-tiles", "demo-wooden-alphabet-puzzle"].includes(t.slug) },
    });
  }
  const col = await prisma.collection.upsert({
    where: { slug: "demo-gifts-for-curious-toddlers" }, update: {},
    create: { slug: "demo-gifts-for-curious-toddlers", name: "Gifts for curious toddlers", tagline: "Simple toys that make first discoveries fun.", description: "A hand-picked set of toys for ages one to three that suit small hands and big curiosity.", showOnHome: true, isActive: true },
  });
  const ids = await prisma.product.findMany({ where: { slug: { in: ["demo-wooden-stacking-rings", "demo-shape-sorter-cube", "demo-wooden-alphabet-puzzle", "demo-pretend-play-kitchen-set"] } }, select: { id: true } });
  for (const [i, p] of ids.entries()) await prisma.collectionProduct.upsert({ where: { collectionId_productId: { collectionId: col.id, productId: p.id } }, update: {}, create: { collectionId: col.id, productId: p.id, sortOrder: i } });
  console.log(`Added ${toys.length} demo toys and 1 demo collection.`);
}
main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
