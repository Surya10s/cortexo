import { prisma } from "./prisma";
import { FOUNDER_PHOTO, HERO_PHOTO } from "./banners";
import { bisLicence, missingBusinessInfo } from "./business";
import { parseSpecs } from "./productContent";
import { brand } from "@/theme/theme.config";

export type Todo = { text: string; items?: { id: string; name: string }[]; urgent?: boolean };

/** What only the owner can finish, worked out from the real shop data (Admin > Dashboard). */
export async function launchTodo(): Promise<Todo[]> {
  const rows = await prisma.product.findMany({
    where: { isActive: true }, orderBy: { name: "asc" },
    select: { id: true, name: true, price: true, mrp: true, specs: true, materials: true, image: true, _count: { select: { images: true } } },
  });
  const pick = (f: (p: (typeof rows)[number]) => boolean) => rows.filter(f).map((p) => ({ id: p.id, name: p.name }));
  const odd = pick((p) => p.price < 5000 || (p.mrp !== null && p.price < p.mrp * 0.2));
  const noBis = pick((p) => !bisLicence(parseSpecs(p.specs)));
  const fewPhotos = pick((p) => p._count.images < 3);
  const noMaterial = pick((p) => !p.materials?.trim());
  const business = missingBusinessInfo();
  return [
    ...(odd.length ? [{ urgent: true, text: "Check these prices: under ₹50 or more than 80% off", items: odd }] : []),
    ...(/[a-z]/.test(brand.name) && /^[A-Z]{2}[a-z]/.test(brand.name) ? [{ urgent: true, text: `The shop name reads “${brand.name}”, with two capitals. Correct NEXT_PUBLIC_STORE_NAME in Vercel` }] : []),
    ...(noBis.length ? [{ urgent: true, text: "No BIS licence number on file (Specifications → “BIS licence: CM/L-…”)", items: noBis }] : []),
    ...(business.length ? [{ text: `Business details missing in lib/business.ts: ${business.join(", ")}` }] : []),
    ...(!HERO_PHOTO ? [{ text: "Homepage photo: save it as public/banners/hero.jpg" }] : []),
    ...(!FOUNDER_PHOTO ? [{ text: "Founder photo: save it as public/banners/founder.jpg" }] : []),
    ...(fewPhotos.length ? [{ text: "Fewer than 4 photos", items: fewPhotos }] : []),
    ...(noMaterial.length ? [{ text: "Materials not filled in", items: noMaterial }] : []),
  ];
}
