import { prisma } from "./prisma";

/** Order statuses from which a buyer may review (they should have received the goods). */
export const REVIEWABLE: string[] = ["SHIPPED", "DELIVERED"];

/** Recalculate the cached rating on a product from its PUBLISHED reviews. */
export async function recomputeRating(productId: string) {
  const agg = await prisma.review.aggregate({
    where: { productId, status: "PUBLISHED" },
    _avg: { rating: true },
    _count: { rating: true },
  });
  await prisma.product.update({
    where: { id: productId },
    data: { avgRating: Math.round((agg._avg.rating ?? 0) * 10) / 10, reviewCount: agg._count.rating },
  });
}