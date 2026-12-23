import { prisma } from "./prisma";
import { FOUNDER_PHOTO, HERO_PHOTO } from "./banners";
import { bisLicence, missingBusinessInfo } from "./business";
import { parseSpecs } from "./productContent";
import { priceProblem } from "./constants";

export type Todo = { text: string; items?: { id: string; name: string }[]; urgent?: boolean };

/** What only the owner can finish, worked out from the real shop data (Admin > Dashboard). */
export async function launchTodo(): Promise<Todo[]> {
  const rows = await prisma.product.findMany({
    where: { isActive: true }, orderBy: { name: "asc" },
    select: { id: true, name: true, price: true, mrp: true, specs: true, materials: true, image: true, ageMinMonths: true, safetyInfo: true, videoUrl: true, _count: { select: { images: true } } },
  });
  const pick = (f: (p: (typeof rows)[number]) => boolean) => rows.filter(f).map((p) => ({ id: p.id, name: p.name }));
  const odd = pick((p) => priceProblem(p.price, p.mrp) !== null);
  // "For children 3 years and up" or "Not suitable for children under 3" in the safety text, but listed for younger children.
  const tooYoung = pick((p) => {
    const m = /(?:children|for ages?)\s+(\d{1,2})\s*(?:years?|yrs?)?\s*(?:and up|and over|\+)|under\s+(\d{1,2})\s+years/i.exec(p.safetyInfo ?? "");
    return m !== null && (p.ageMinMonths ?? 0) < Number(m[1] ?? m[2]) * 12;
  });
  const noVideo = pick((p) => p.price >= 100000 && !p.videoUrl?.trim());
  const noBis = pick((p) => !bisLicence(parseSpecs(p.specs)));
  const fewPhotos = pick((p) => p._count.images < 3);
  const noMaterial = pick((p) => !p.materials?.trim());
  const business = missingBusinessInfo();
  return [
    ...(odd.length ? [{ urgent: true, text: "Check these prices. Toys under ₹50 are kept out of the shop until corrected", items: odd }] : []),
    ...(tooYoung.length ? [{ urgent: true, text: "SAFETY: listed for younger children than the toy's own safety text allows", items: tooYoung }] : []),
    ...(noBis.length ? [{ urgent: true, text: "No BIS licence number on file (Specifications → “BIS licence: CM/L-…”)", items: noBis }] : []),
    ...(business.length ? [{ text: `Business details missing in lib/business.ts: ${business.join(", ")}` }] : []),
    ...(!HERO_PHOTO ? [{ text: "Homepage photo: save it as public/banners/hero.jpg" }] : []),
    ...(!FOUNDER_PHOTO ? [{ text: "Founder photo: save it as public/banners/founder.jpg" }] : []),
    ...(fewPhotos.length ? [{ text: "Fewer than 4 photos", items: fewPhotos }] : []),
    ...(noVideo.length ? [{ text: "Toys over ₹1,000 without a demonstration video", items: noVideo }] : []),
    ...(noMaterial.length ? [{ text: "Materials not filled in", items: noMaterial }] : []),
  ];
}
