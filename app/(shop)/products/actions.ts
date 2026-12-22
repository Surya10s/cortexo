"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { reviewSchema } from "@/lib/validators";
import { constEq } from "@/lib/session";
import { rememberOrder } from "@/lib/orderAccess";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { recomputeRating, REVIEWABLE } from "@/lib/reviews";
import { revalidateCatalog } from "@/lib/cache";

// Reviews need no customer account: the secret order token proves the buyer, and the
// unique (productId, orderId) pair limits it to one review per product per order.
export async function submitReview(formData: FormData) {
  const back = async (slug: string, o: string, t: string, msg: string): Promise<never> => {
    await rememberOrder(o, t);
    redirect(`/products/${slug}/review?orderId=${encodeURIComponent(o)}&error=${encodeURIComponent(msg)}`);
  };

  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = reviewSchema.safeParse({ ...raw, title: raw.title || undefined });
  if (!parsed.success) {
    const p = await prisma.product.findUnique({ where: { id: String(raw.productId) }, select: { slug: true } });
    if (!p) redirect("/");
    return back(p.slug, String(raw.orderId ?? ""), String(raw.token ?? ""), parsed.error.issues[0].message);
  }
  const d = parsed.data;
  const product = await prisma.product.findUnique({ where: { id: d.productId }, select: { slug: true } });
  if (!product) redirect("/");

  if (!(await rateLimit(`review:${clientIp(await headers())}`, 6, 10 * 60 * 1000))) {
    return back(product.slug, d.orderId, d.token, "Too many attempts. Please try again later.");
  }
  const order = await prisma.order.findUnique({ where: { id: d.orderId }, include: { items: true } });
  if (!order || !constEq(d.token, order.accessToken) || !REVIEWABLE.includes(order.status) || !order.items.some((i) => i.productId === d.productId)) {
    return back(product.slug, d.orderId, d.token, "You can only review products from your shipped orders.");
  }
  try {
    await prisma.review.create({
      data: { productId: d.productId, orderId: d.orderId, authorName: d.authorName, rating: d.rating, title: d.title ?? null, body: d.body },
    });
  } catch (e: any) {
    if (e?.code === "P2002") return back(product.slug, d.orderId, d.token, "You have already reviewed this product for this order.");
    throw e;
  }
  await recomputeRating(d.productId);
  revalidateCatalog(); // product page, listings and "top rated" all show the rating
  revalidatePath(`/products/${product.slug}`);
  redirect(`/products/${product.slug}?reviewed=1#reviews`);
}
