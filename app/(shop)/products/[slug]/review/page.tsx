import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { constEq } from "@/lib/session";
import { submitReview } from "../../actions";
import { REVIEWABLE } from "@/lib/reviews";

export const dynamic = "force-dynamic";
export const metadata = { title: "Write a review", robots: { index: false } };

const field = "w-full rounded-md border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-stone-900";

export default async function ReviewPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ orderId?: string; t?: string; error?: string }> }) {
  const [{ slug }, { orderId, t, error }] = await Promise.all([params, searchParams]);
  const product = await prisma.product.findUnique({ where: { slug } });
  const order = orderId ? await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } }) : null;

  const msg = (m: string) => (
    <div className="mx-auto max-w-xl text-center"><h1 className="text-2xl font-semibold">Write a review</h1><p className="mt-3 text-stone-600">{m}</p>
      <Link href="/" className="mt-4 inline-block rounded-md bg-stone-900 px-5 py-2 text-white">Back to shop</Link></div>
  );
  if (!product || !order || !t || !constEq(t, order.accessToken) || !order.items.some((i) => i.productId === product.id)) {
    return msg("Use the review link from your order page or shipping email.");
  }
  if (!REVIEWABLE.includes(order.status)) return msg("You can review this product once your order has shipped.");
  const existing = await prisma.review.findUnique({ where: { productId_orderId: { productId: product.id, orderId: order.id } } });
  if (existing) return msg("You have already reviewed this product. Thank you!");

  return (
    <form action={submitReview} className="mx-auto max-w-xl space-y-4">
      <h1 className="text-2xl font-semibold">Review: {product.name}</h1>
      <input type="hidden" name="productId" value={product.id} />
      <input type="hidden" name="orderId" value={order.id} />
      <input type="hidden" name="token" value={t} />
      <fieldset>
        <legend className="mb-1 text-sm font-medium">Your rating</legend>
        <div className="flex flex-wrap gap-4 text-sm">
          {[5, 4, 3, 2, 1].map((n) => (
            <label key={n} className="flex items-center gap-1"><input type="radio" name="rating" value={n} required /> {n} ★</label>
          ))}
        </div>
      </fieldset>
      <label className="block text-sm"><span className="mb-1 block font-medium">Your name (shown publicly)</span>
        <input name="authorName" required maxLength={40} defaultValue={order.customerName.split(" ")[0]} className={field} /></label>
      <label className="block text-sm"><span className="mb-1 block font-medium">Headline (optional)</span>
        <input name="title" maxLength={100} className={field} /></label>
      <label className="block text-sm"><span className="mb-1 block font-medium">Your review</span>
        <textarea name="body" required minLength={10} maxLength={2000} rows={5} className={field} /></label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button className="rounded-md bg-stone-900 px-5 py-2 font-medium text-white hover:bg-stone-700">Post review</button>
    </form>
  );
}
