import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const categories = [
  { slug: "home-kitchen", name: "Home & Kitchen", description: "Everyday pieces for the home.", sortOrder: 1 },
  { slug: "fashion", name: "Fashion", description: "Clothing and accessories.", sortOrder: 2 },
  { slug: "decor", name: "Decor", description: "Make your space yours.", sortOrder: 3 },
];

// [name, category slug, brand, specs]
const products: [string, string, string, string][] = [
  ["Ceramic Mug", "home-kitchen", "Kiln & Co", "Material: Stoneware\nCapacity: 350 ml\nDishwasher safe: Yes"],
  ["Linen Tote", "fashion", "Loomcraft", "Material: 100% linen\nDimensions: 40 x 35 cm\nHandle drop: 25 cm"],
  ["Brass Diya", "decor", "Heritage Metals", "Material: Solid brass\nDiameter: 8 cm\nFinish: Hand polished"],
  ["Cotton Kurta", "fashion", "Loomcraft", "Fabric: Cotton\nFit: Regular\nCare: Machine wash cold"],
  ["Wooden Tray", "home-kitchen", "Kiln & Co", "Material: Sheesham wood\nSize: 35 x 25 cm"],
  ["Hand-poured Candle", "decor", "Wickly", "Wax: Soy\nBurn time: 40 hours\nWeight: 200 g"],
  ["Silk Scarf", "fashion", "Loomcraft", "Material: Silk\nSize: 90 x 90 cm"],
  ["Terracotta Planter", "decor", "Kiln & Co", "Material: Terracotta\nHeight: 18 cm\nDrainage hole: Yes"],
  ["Leather Wallet", "fashion", "Hide & Stitch", "Material: Genuine leather\nCard slots: 6\nColour: Tan"],
  ["Jute Rug", "home-kitchen", "Heritage Metals", "Material: Jute\nSize: 120 x 180 cm\nCare: Spot clean"],
];

async function main() {
  const catId: Record<string, string> = {};
  for (const c of categories) {
    const row = await prisma.category.upsert({ where: { slug: c.slug }, update: c, create: c });
    catId[c.slug] = row.id;
  }

  for (let i = 0; i < products.length; i++) {
    const [name, cat, brand, specs] = products[i];
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const price = (299 + i * 150) * 100;
    const image = `/products/product-${i + 1}.jpg`;
    const data = {
      slug,
      name,
      shortDescription: `${name} by ${brand} - handcrafted, made to last.`,
      description: `${name} is handcrafted with care using quality materials.\n\nEach piece is slightly unique, which is part of its charm. Replace this text with your real product description.`,
      specs,
      brand,
      sku: `SKU-${String(i + 1).padStart(4, "0")}`,
      price,
      mrp: Math.round((price * 1.25) / 100) * 100, // shows a "20% off" style badge
      image,
      stock: 20,
      isActive: true,
      isFeatured: i < 4,
      categoryId: catId[cat],
    };
    const p = await prisma.product.upsert({ where: { slug }, update: data, create: data });
    // gallery: reuse the main image (add more files under /public/products and list them in admin)
    await prisma.productImage.deleteMany({ where: { productId: p.id } });
    await prisma.productImage.create({ data: { productId: p.id, url: image, alt: name, sortOrder: 0 } });
  }

  await prisma.coupon.upsert({
    where: { code: "WELCOME10" },
    update: { firstOrderOnly: true, isPublic: true },
    create: {
      code: "WELCOME10", description: "10% off your first order (max Rs.200)", type: "PERCENT", value: 10,
      minSubtotal: 499 * 100, maxDiscount: 200 * 100, firstOrderOnly: true, isPublic: true,
    },
  });
  console.log("Seeded", categories.length, "categories,", products.length, "products and 1 coupon (WELCOME10)");
}
main().finally(() => prisma.$disconnect());
