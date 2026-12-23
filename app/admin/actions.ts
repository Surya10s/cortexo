"use server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { priceProblem } from "@/lib/constants";
import { COOKIE, TTL_MS, authConfigured, createToken, passwordMatches } from "@/lib/session";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { changeOrderStatus, markRefunded, recheckStock } from "@/lib/orders";
import { adminAction } from "@/lib/safeAction";
import { fail, ok, zodFieldErrors, type ActionState } from "@/lib/actionResult";
import { recomputeRating } from "@/lib/reviews";
import { sendAgain } from "@/lib/notifications";
import { reconcileOrderRefunds, refundOrder } from "@/lib/refunds";
import { rupeesToPaise } from "@/lib/refundLogic";
import { revalidateCatalog } from "@/lib/cache";
import { deleteUnusedImages } from "@/lib/cloudinary";
import { isImageRef } from "@/lib/image";
import { photoAlt } from "@/lib/photoKinds";
import { slugify } from "@/lib/utils";
import { parseVideo, parseFaqs } from "@/lib/productContent";
import { AGE_GROUPS, isSkillSlug } from "@/lib/taxonomy";

const enc = encodeURIComponent;
const okTo = (path: string, msg: string): never => redirect(`${path}?ok=${enc(msg)}`);
type R = Promise<NonNullable<ActionState>>;
const idOf = (f: FormData) => String(f.get("id") ?? "").trim().slice(0, 64);
const NONE = fail("Nothing to do: the item was not specified.");
const flushStore = () => { revalidateCatalog(); revalidatePath("/", "layout"); };

// ============================================================ auth
export async function login(formData: FormData) {
  if (!authConfigured()) redirect("/admin/login?error=config");
  const ip = clientIp(await headers());
  // 5 attempts per 15 minutes per IP
  if (!(await rateLimit(`login:${ip}`, 5, 15 * 60 * 1000))) redirect("/admin/login?error=rate");
  const pw = String(formData.get("password") ?? "");
  if (!(await passwordMatches(pw))) redirect("/admin/login?error=1");
  (await cookies()).set(COOKIE, await createToken(), {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: TTL_MS / 1000,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/admin/login");
}

// ============================================================ orders
const statusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["PENDING", "PAID", "FAILED", "SHIPPED", "DELIVERED", "CANCELLED"]),
});
const refreshOrder = (id: string) => { revalidatePath("/admin/orders"); revalidatePath(`/admin/orders/${id}`); revalidatePath("/admin"); };

export async function updateOrderStatus(_p: ActionState, formData: FormData): R {
  return adminAction("updateOrderStatus", async () => {
    const p = statusSchema.safeParse(Object.fromEntries(formData));
    if (!p.success) return fail("Choose a valid status.");
    const r = await changeOrderStatus(p.data.id, p.data.status);
    refreshOrder(p.data.id);
    if (!r.ok) return fail(r.error ?? "Could not update the order.");
    return ok(r.unchanged ? `Order is already ${p.data.status}.` : `Order marked ${p.data.status}.`);
  });
}

const shipSchema = z.object({
  id: z.string().min(1),
  trackingCarrier: z.string().trim().max(60).optional(),
  trackingNumber: z.string().trim().max(80).optional(),
});

/** PAID -> SHIPPED with tracking saved in the SAME transaction; the customer is then emailed (queued, retried if it fails). */
export async function shipOrder(_p: ActionState, formData: FormData): R {
  return adminAction("shipOrder", async () => {
    const p = shipSchema.safeParse(Object.fromEntries(formData));
    if (!p.success) return fail("Check the tracking details.", zodFieldErrors(p.error.issues));
    const r = await changeOrderStatus(p.data.id, "SHIPPED", {
      trackingCarrier: p.data.trackingCarrier || null, trackingNumber: p.data.trackingNumber || null, shippedAt: new Date(),
    });
    refreshOrder(p.data.id);
    if (!r.ok) return fail(r.error ?? "Could not ship the order.");
    if (r.unchanged) return ok("Order was already shipped.");
    return ok("Marked as shipped. The customer is being emailed.");
  });
}

const NOTIFY_TYPES = ["ORDER_CONFIRMED", "ORDER_SHIPPED", "REVIEW_REQUEST"] as const;
const resendSchema = z.object({ id: z.string().min(1), type: z.enum(NOTIFY_TYPES) });

/** Send an email again (e.g. it failed, or the customer asks for the link). */
export async function resendNotification(_p: ActionState, formData: FormData): R {
  return adminAction("resendNotification", async () => {
    const p = resendSchema.safeParse(Object.fromEntries(formData));
    if (!p.success) return fail("Choose which message to send.");
    const r = await sendAgain(p.data.id, p.data.type);
    refreshOrder(p.data.id);
    if (r === "no_email") return fail("This order's email address is not valid.");
    if (r === "sent") return ok("Email sent.");
    if (r === "retry") return ok("The email service is busy; it will be retried automatically.");
    if (r === "skipped") return fail("Email is not configured yet: set RESEND_API_KEY and EMAIL_FROM.");
    return fail("The email was rejected. The reason is shown under the order's emails.");
  });
}

export async function saveTracking(_p: ActionState, formData: FormData): R {
  return adminAction("saveTracking", async () => {
    const p = shipSchema.safeParse(Object.fromEntries(formData));
    if (!p.success) return fail("Check the tracking details.", zodFieldErrors(p.error.issues));
    const r = await prisma.order.updateMany({
      where: { id: p.data.id, status: { in: ["SHIPPED", "DELIVERED"] } },
      data: { trackingCarrier: p.data.trackingCarrier || null, trackingNumber: p.data.trackingNumber || null },
    });
    if (r.count === 0) return fail("Tracking can only be edited on shipped orders.");
    refreshOrder(p.data.id);
    return ok("Tracking saved.");
  });
}

/** After restocking: try to deduct stock for a paid-but-short order and clear the flag. */
export async function recheckOrderStock(_p: ActionState, formData: FormData): R {
  return adminAction("recheckOrderStock", async () => {
    const id = idOf(formData); if (!id) return NONE;
    const r = await recheckStock(id);
    refreshOrder(id);
    return r.ok ? ok("Stock deducted. This order can now be shipped.") : fail(r.error ?? "Could not re-check stock.");
  });
}

/** The admin confirms the refund was issued in the Razorpay dashboard. */
export async function markOrderRefunded(_p: ActionState, formData: FormData): R {
  return adminAction("markOrderRefunded", async () => {
    const id = idOf(formData); if (!id) return NONE;
    const done = await markRefunded(id);
    refreshOrder(id);
    return done ? ok("Marked as refunded.") : fail("This order has no refund pending.");
  });
}

const refundSchema = z.object({ id: z.string().min(1).max(64), amount: z.string().max(20), reason: z.string().trim().max(250).optional() });

/** Send money back to the customer through Razorpay: any amount up to what is left on the order. */
export async function issueRefund(_p: ActionState, formData: FormData): R {
  return adminAction("issueRefund", async () => {
    const p = refundSchema.safeParse(Object.fromEntries(formData));
    if (!p.success) return fail("Check the refund amount and reason.");
    const ip = clientIp(await headers());
    if (!(await rateLimit(`refund:${ip}`, 10, 10 * 60 * 1000))) return fail("Too many refunds in a short time. Wait a few minutes.");
    const r = await refundOrder(p.data.id, rupeesToPaise(p.data.amount), p.data.reason ?? "");
    refreshOrder(p.data.id);
    return r.ok ? ok(r.message) : fail(r.error);
  });
}

/** Pull the latest refund statuses from Razorpay (also picks up refunds made in the Razorpay dashboard). */
export async function checkRefunds(_p: ActionState, formData: FormData): R {
  return adminAction("checkRefunds", async () => {
    const id = idOf(formData); if (!id) return NONE;
    await reconcileOrderRefunds(id);
    refreshOrder(id);
    return ok("Refund status updated from Razorpay.");
  });
}

/** Only orders that never completed payment (or were cancelled and refunded) can be deleted. */
export async function deleteOrder(_p: ActionState, formData: FormData): R {
  return adminAction("deleteOrder", async () => {
    const id = idOf(formData); if (!id) return NONE;
    const r = await prisma.order.deleteMany({ where: { id, status: { in: ["PENDING", "FAILED", "CANCELLED"] }, refundDue: false, refunds: { none: {} } } });
    if (r.count === 0) {
      const o = await prisma.order.findUnique({ where: { id }, select: { refundDue: true } });
      if (!o) return okTo("/admin/orders", "Order was already deleted");
      if (o.refundDue) return fail("A refund is still pending for this order. Refund it first.");
      const refunded = await prisma.refund.count({ where: { orderId: id } });
      return fail(refunded ? "This order has refunds on record, so it is kept for your accounts." : "Only unpaid or cancelled orders can be deleted.");
    }
    return okTo("/admin/orders", "Order deleted");
  });
}

// ============================================================ shared
type SlugModel = "product" | "category" | "collection" | "article";
async function uniqueSlug(model: SlugModel, base: string, ignoreId?: string) {
  const root = base || "item";
  for (let n = 1; n < 100; n++) {
    const candidate = n === 1 ? root : `${root}-${n}`;
    const where = { slug: candidate, ...(ignoreId ? { id: { not: ignoreId } } : {}) };
    const hit =
      model === "product" ? await prisma.product.findFirst({ where, select: { id: true } })
      : model === "category" ? await prisma.category.findFirst({ where, select: { id: true } })
      : model === "collection" ? await prisma.collection.findFirst({ where, select: { id: true } })
      : await prisma.article.findFirst({ where, select: { id: true } });
    if (!hit) return candidate;
  }
  return `${root}-${Date.now()}`;
}

const optText = (max: number) => z.string().trim().max(max).optional().transform((v) => v || null);
const slugRule = z.string().trim().toLowerCase().max(100).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug: lowercase letters, numbers and hyphens only");
const imgMsg = "Image must be /products/photo.jpg or a full https:// image URL";
const twoDecimals = (v: number) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;

/** Which field a unique-constraint error is about (Prisma puts it in meta.target). */
function uniqueField(e: unknown, fallback: string): string {
  const t = (e as { meta?: { target?: unknown } })?.meta?.target;
  const s = Array.isArray(t) ? t.join(",") : String(t ?? "");
  return s.includes("sku") ? "sku" : s.includes("slug") ? "slug" : fallback;
}
const code = (e: unknown) => (e as { code?: string } | null)?.code;

// ============================================================ products
const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Enter a product name").max(120),
  slug: slugRule,
  categoryId: z.string().optional().transform((v) => v || null),
  brand: optText(80),
  sku: optText(60),
  shortDescription: optText(200),
  description: z.string().trim().min(1, "Enter a description").max(5000),
  specs: optText(2000),
  price: z.coerce.number({ error: "Enter a price" }).min(1, "Price must be at least 1").max(1_000_000, "Price is too high").refine(twoDecimals, "Use at most 2 decimal places"),
  mrp: z.coerce.number().max(10_000_000, "MRP is too high").refine(twoDecimals, "Use at most 2 decimal places").optional(),
  image: z.string().trim().min(1, "Add a main image").refine(isImageRef, imgMsg),
  // ---- learning content ----
  ageFrom: z.coerce.number().min(0, "Age cannot be negative").max(18, "Use a value up to 18").optional(),
  ageTo: z.coerce.number().min(0, "Age cannot be negative").max(18, "Use a value up to 18").optional(),
  benefits: optText(3000), howToPlay: optText(3000), playIdeas: optText(3000), inTheBox: optText(1500), safetyInfo: optText(1500),
  materials: optText(200), dimensions: optText(200), faqs: optText(4000), imageAlt: optText(160),
  seoTitle: optText(70), seoDescription: optText(170),
  videoUrl: optText(300).refine((v) => v === null || parseVideo(v) !== null, "Use a YouTube link or an https .mp4/.webm file URL"),
  stock: z.coerce.number({ error: "Enter the stock" }).int("Stock must be a whole number").min(0, "Stock cannot be negative").max(100000, "Stock is too high"),
});

export async function saveProduct(_p: ActionState, formData: FormData): R {
  return adminAction("saveProduct", async () => {
    const raw = Object.fromEntries(formData) as Record<string, string>;
    const typedSlug = (raw.slug ?? "").trim();
    const p = productSchema.safeParse({
      ...raw, id: raw.id || undefined, slug: typedSlug || slugify(raw.name ?? "") || "product", mrp: raw.mrp ? raw.mrp : undefined,
      ageFrom: raw.ageFrom ? raw.ageFrom : undefined, ageTo: raw.ageTo ? raw.ageTo : undefined,
    });
    if (!p.success) return fail("Please fix the highlighted fields.", zodFieldErrors(p.error.issues));

    const { ageFrom, ageTo, ...content } = p.data;
    if (ageFrom !== undefined && ageTo !== undefined && ageTo < ageFrom) return fail("Please fix the highlighted fields.", { ageTo: "“Age to” must be the same as or higher than “Age from”" });
    const faqLines = (content.faqs ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (faqLines.length !== parseFaqs(content.faqs).length) return fail("Please fix the highlighted fields.", { faqs: "Each FAQ goes on its own line as: Question | Answer" });
    const skills = [...new Set(formData.getAll("skills").map(String).filter(isSkillSlug))];

    const image = p.data.image;
    // One photo per line: "url" or "url<TAB>kind" (see lib/photoKinds.ts).
    const kinds = new Map<string, string>();
    for (const l of (raw.gallery ?? "").split("\n")) { const [u, k] = l.trim().split("\t"); if (u && u !== image) kinds.set(u, k ?? ""); }
    const gallery = [...kinds.keys()];
    if (gallery.length > 8) return fail("Please fix the highlighted fields.", { gallery: "At most 8 gallery images" });
    if (gallery.some((g) => !isImageRef(g))) return fail("Please fix the highlighted fields.", { gallery: `Gallery: ${imgMsg}` });

    const { id, price, mrp, slug: slugIn, stock, ...rest } = content;
    const pricePaise = Math.round(price * 100);
    const mrpPaise = mrp ? Math.round(mrp * 100) : null;
    if (mrpPaise !== null && mrpPaise <= pricePaise) return fail("Please fix the highlighted fields.", { mrp: "MRP must be higher than the selling price (or leave it empty)" });

    const problem = formData.get("isActive") === "on" ? priceProblem(pricePaise, mrpPaise) : null;
    if (problem) return fail("This price looks like a mistake, so the toy was not published.", { price: `${problem} To save it as a draft, untick Active.` });

    const slug = typedSlug ? slugIn : await uniqueSlug("product", slugIn, id);
    const before = id ? await prisma.product.findUnique({ where: { id }, include: { images: true } }) : null;
    if (id && !before) return fail("This product no longer exists. It may have been deleted in another tab.");

    // Lost-update guard: only write stock if the admin actually changed it. Otherwise sales that happened
    // since this form was opened would be overwritten with the old number (=> overselling).
    const stockChanged = !id || String(raw.stockLoaded ?? "") !== String(stock);
    const data = {
      ...rest, slug, price: pricePaise, mrp: mrpPaise, skills,
      ageMinMonths: ageFrom !== undefined ? Math.round(ageFrom * 12) : null,
      ageMaxMonths: ageTo !== undefined ? Math.round(ageTo * 12) : null,
      ...(stockChanged ? { stock } : {}),
      isActive: formData.get("isActive") === "on", isFeatured: formData.get("isFeatured") === "on",
    };

    try {
      await prisma.$transaction(async (tx) => {
        const saved = id ? await tx.product.update({ where: { id }, data }) : await tx.product.create({ data: { ...data, stock } });
        await tx.productImage.deleteMany({ where: { productId: saved.id } });
        if (gallery.length) await tx.productImage.createMany({ data: gallery.map((url, i) => ({ productId: saved.id, url, alt: photoAlt(kinds.get(url), rest.name, i + 2), sortOrder: i })) });
      });
    } catch (e) {
      if (code(e) === "P2002") { const f = uniqueField(e, "slug"); return fail("Please fix the highlighted fields.", { [f]: f === "sku" ? "That SKU is already used by another product" : "That URL slug is already used by another product" }); }
      if (code(e) === "P2003") return fail("Please fix the highlighted fields.", { categoryId: "That category no longer exists" });
      throw e;
    }

    if (before) {
      const keep = new Set([image, ...gallery]);
      await deleteUnusedImages([before.image, ...before.images.map((i) => i.url)].filter((u) => !keep.has(u)));
    }
    flushStore();
    return okTo("/admin/products", id ? "Product saved" : "Product created");
  });
}

/** Products that have orders cannot be deleted (order history needs them): hide them instead. */
export async function deleteProduct(_p: ActionState, formData: FormData): R {
  return adminAction("deleteProduct", async () => {
    const id = idOf(formData); if (!id) return NONE;
    if ((await prisma.orderItem.count({ where: { productId: id } })) > 0) return fail("This product has orders, so it can't be deleted. Hide it instead (untick Active).");
    const old = await prisma.product.findUnique({ where: { id }, include: { images: true } });
    if (old) {
      try { await prisma.product.delete({ where: { id } }); }
      catch (e) {
        if (code(e) === "P2003") return fail("This product just received an order, so it can't be deleted. Hide it instead.");
        if (code(e) !== "P2025") throw e;
      }
      await deleteUnusedImages([old.image, ...old.images.map((i) => i.url)]);
    }
    flushStore();
    if (formData.get("navigate") === "list") return okTo("/admin/products", old ? "Product deleted" : "Product was already deleted");
    return ok(old ? "Product deleted." : "Product was already deleted.");
  });
}

/** Sets an explicit value (not a flip), so a double click is harmless. */
export async function setProductFlag(_p: ActionState, formData: FormData): R {
  return adminAction("setProductFlag", async () => {
    const id = idOf(formData);
    const field = formData.get("field");
    const value = formData.get("value") === "true";
    if (!id || (field !== "isActive" && field !== "isFeatured")) return NONE;
    if (field === "isActive" && value) {
      const p = await prisma.product.findUnique({ where: { id }, select: { price: true, mrp: true } });
      const problem = p && priceProblem(p.price, p.mrp);
      if (problem) return fail(`Not published: the price looks like a mistake. ${problem}`);
    }
    try { await prisma.product.update({ where: { id }, data: { [field]: value } }); }
    catch (e) { if (code(e) === "P2025") return fail("That product no longer exists. Reload the page."); throw e; }
    flushStore();
    return ok(field === "isActive" ? (value ? "Product is now visible." : "Product is now hidden.") : (value ? "Product featured." : "Product unfeatured."));
  });
}

export async function updateStock(_p: ActionState, formData: FormData): R {
  return adminAction("updateStock", async () => {
    const id = idOf(formData);
    const raw = String(formData.get("stock") ?? "").trim();
    const stock = Number(raw);
    if (!id) return NONE;
    if (raw === "" || !Number.isInteger(stock) || stock < 0 || stock > 100000) return fail("Stock must be a whole number from 0 to 100000.", { stock: "0 to 100000" });
    if (String(formData.get("stockLoaded") ?? "") === String(stock)) return ok("Stock unchanged.");
    try { await prisma.product.update({ where: { id }, data: { stock } }); }
    catch (e) { if (code(e) === "P2025") return fail("That product no longer exists. Reload the page."); throw e; }
    flushStore();
    return ok(`Stock set to ${stock}.`);
  });
}

export async function duplicateProduct(_p: ActionState, formData: FormData): R {
  return adminAction("duplicateProduct", async () => {
    const id = idOf(formData); if (!id) return NONE;
    const src = await prisma.product.findUnique({ where: { id }, include: { images: true } });
    if (!src) return fail("That product no longer exists. Reload the page.");
    const slug = await uniqueSlug("product", `${src.slug}-copy`);
    const copy = await prisma.product.create({
      data: {
        slug, name: `${src.name} (copy)`, shortDescription: src.shortDescription, description: src.description, specs: src.specs,
        brand: src.brand, sku: null, price: src.price, mrp: src.mrp, image: src.image, stock: src.stock,
        isActive: false, isFeatured: false, categoryId: src.categoryId,
        images: { create: src.images.map((i) => ({ url: i.url, alt: i.alt, sortOrder: i.sortOrder })) },
      },
    });
    return okTo(`/admin/products/${copy.id}`, "Copy created (hidden). Edit it and tick Active when ready.");
  });
}

// ============================================================ categories
const categorySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Enter a category name").max(80),
  slug: slugRule,
  description: optText(200),
  image: z.string().trim().optional().transform((v) => v || null).refine((v) => v === null || isImageRef(v), imgMsg),
  sortOrder: z.coerce.number().int("Whole number").min(0, "0 or more").max(9999, "At most 9999").default(0),
});

export async function saveCategory(_p: ActionState, formData: FormData): R {
  return adminAction("saveCategory", async () => {
    const raw = Object.fromEntries(formData) as Record<string, string>;
    const typedSlug = (raw.slug ?? "").trim();
    const p = categorySchema.safeParse({ ...raw, id: raw.id || undefined, slug: typedSlug || slugify(raw.name ?? "") || "category" });
    if (!p.success) return fail("Please fix the highlighted fields.", zodFieldErrors(p.error.issues));
    const { id, slug: slugIn, ...rest } = p.data;
    const slug = typedSlug ? slugIn : await uniqueSlug("category", slugIn, id);
    const before = id ? await prisma.category.findUnique({ where: { id }, select: { image: true } }) : null;
    if (id && !before) return fail("This category no longer exists. It may have been deleted in another tab.");
    const data = { ...rest, slug, isActive: formData.get("isActive") === "on" };
    try {
      if (id) await prisma.category.update({ where: { id }, data });
      else await prisma.category.create({ data });
    } catch (e) {
      if (code(e) === "P2002") return fail("Please fix the highlighted fields.", { slug: "That URL slug is already used by another category" });
      throw e;
    }
    if (before?.image && before.image !== rest.image) await deleteUnusedImages([before.image]);
    flushStore();
    return okTo("/admin/categories", id ? "Category saved" : "Category created");
  });
}

export async function deleteCategory(_p: ActionState, formData: FormData): R {
  return adminAction("deleteCategory", async () => {
    const id = idOf(formData); if (!id) return NONE;
    const c = await prisma.category.findUnique({ where: { id }, select: { image: true } });
    if (c) {
      try { await prisma.category.delete({ where: { id } }); } // its products are kept, just uncategorised
      catch (e) { if (code(e) !== "P2025") throw e; }
      await deleteUnusedImages([c.image]);
    }
    flushStore();
    const msg = c ? "Category deleted. Its products are now uncategorised." : "Category was already deleted.";
    if (formData.get("navigate") === "list") return okTo("/admin/categories", msg);
    return ok(msg);
  });
}

// ============================================================ reviews
export async function setReviewStatus(_p: ActionState, formData: FormData): R {
  return adminAction("setReviewStatus", async () => {
    const id = idOf(formData); if (!id) return NONE;
    const status = formData.get("status") === "HIDDEN" ? "HIDDEN" : "PUBLISHED";
    let productId: string;
    try { productId = (await prisma.review.update({ where: { id }, data: { status }, select: { productId: true } })).productId; }
    catch (e) { if (code(e) === "P2025") return fail("That review no longer exists. Reload the page."); throw e; }
    await recomputeRating(productId);
    flushStore();
    revalidatePath("/admin/reviews");
    return ok(status === "HIDDEN" ? "Review hidden." : "Review published.");
  });
}

export async function deleteReview(_p: ActionState, formData: FormData): R {
  return adminAction("deleteReview", async () => {
    const id = idOf(formData); if (!id) return NONE;
    let productId: string | null = null;
    try { productId = (await prisma.review.delete({ where: { id }, select: { productId: true } })).productId; }
    catch (e) { if (code(e) !== "P2025") throw e; }
    if (productId) await recomputeRating(productId);
    flushStore();
    revalidatePath("/admin/reviews");
    return ok(productId ? "Review deleted." : "Review was already deleted.");
  });
}

// ============================================================ coupons
const couponSchema = z.object({
  id: z.string().optional(),
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,30}$/, "Code: 3 to 30 letters, numbers, - or _"),
  description: optText(120),
  type: z.enum(["PERCENT", "FLAT"]),
  value: z.coerce.number({ error: "Enter a discount value" }).positive("Enter a discount value").max(1_000_000, "Value is too high"),
  minSubtotal: z.coerce.number().min(0, "0 or more").max(10_000_000).default(0),
  maxDiscount: z.coerce.number().min(0, "0 or more").max(10_000_000).optional(),
  expiresAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date").optional(),
  usageLimit: z.coerce.number().int("Whole number").min(1, "At least 1").optional(),
  perCustomerLimit: z.coerce.number().int("Whole number").min(1, "At least 1").optional(),
});

export async function saveCoupon(_p: ActionState, formData: FormData): R {
  return adminAction("saveCoupon", async () => {
    const raw = Object.fromEntries(formData) as Record<string, string>;
    const p = couponSchema.safeParse({
      ...raw, id: raw.id || undefined, maxDiscount: raw.maxDiscount || undefined, usageLimit: raw.usageLimit || undefined, perCustomerLimit: raw.perCustomerLimit || undefined, expiresAt: raw.expiresAt || undefined,
    });
    if (!p.success) return fail("Please fix the highlighted fields.", zodFieldErrors(p.error.issues));
    const d = p.data;
    if (d.type === "PERCENT" && (d.value < 1 || d.value > 90)) return fail("Please fix the highlighted fields.", { value: "Percent must be between 1 and 90" });

    const data = {
      description: d.description, type: d.type,
      value: d.type === "PERCENT" ? Math.round(d.value) : Math.round(d.value * 100),
      minSubtotal: Math.round(d.minSubtotal * 100),
      maxDiscount: d.type === "PERCENT" && d.maxDiscount ? Math.round(d.maxDiscount * 100) : null,
      expiresAt: d.expiresAt ? new Date(d.expiresAt + "T23:59:59+05:30") : null,
      usageLimit: d.usageLimit ?? null,
      perCustomerLimit: d.perCustomerLimit ?? null,
      firstOrderOnly: formData.get("firstOrderOnly") === "on",
      isPublic: formData.get("isPublic") === "on",
      isActive: formData.get("isActive") === "on",
    };
    try {
      if (d.id) await prisma.coupon.update({ where: { id: d.id }, data }); // the code itself never changes
      else await prisma.coupon.create({ data: { ...data, code: d.code } });
    } catch (e) {
      if (code(e) === "P2002") return fail("Please fix the highlighted fields.", { code: "That code already exists" });
      if (code(e) === "P2025") return fail("This coupon no longer exists. It may have been deleted in another tab.");
      throw e;
    }
    return okTo("/admin/coupons", d.id ? "Coupon saved" : "Coupon created");
  });
}

export async function setCouponActive(_p: ActionState, formData: FormData): R {
  return adminAction("setCouponActive", async () => {
    const id = idOf(formData); if (!id) return NONE;
    const isActive = formData.get("value") === "true";
    try { await prisma.coupon.update({ where: { id }, data: { isActive } }); }
    catch (e) { if (code(e) === "P2025") return fail("That coupon no longer exists. Reload the page."); throw e; }
    revalidatePath("/admin/coupons");
    return ok(isActive ? "Coupon enabled." : "Coupon disabled.");
  });
}

export async function deleteCoupon(_p: ActionState, formData: FormData): R {
  return adminAction("deleteCoupon", async () => {
    const id = idOf(formData); if (!id) return NONE;
    const r = await prisma.coupon.deleteMany({ where: { id } }); // past orders keep the coupon code as text
    revalidatePath("/admin/coupons");
    return ok(r.count ? "Coupon deleted." : "Coupon was already deleted.");
  });
}


// ============================================================ collections
const collectionSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Enter a name").max(80),
  slug: slugRule,
  tagline: optText(160), description: optText(2000),
  image: z.string().trim().optional().transform((v) => v || null).refine((v) => v === null || isImageRef(v), imgMsg),
  imageAlt: optText(160), seoTitle: optText(70), seoDescription: optText(170),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

export async function saveCollection(_p: ActionState, formData: FormData): R {
  return adminAction("saveCollection", async () => {
    const raw = Object.fromEntries(formData) as Record<string, string>;
    const typedSlug = (raw.slug ?? "").trim();
    const p = collectionSchema.safeParse({ ...raw, id: raw.id || undefined, slug: typedSlug || slugify(raw.name ?? "") || "collection" });
    if (!p.success) return fail("Please fix the highlighted fields.", zodFieldErrors(p.error.issues));
    const { id, slug: slugIn, ...rest } = p.data;
    const slug = typedSlug ? slugIn : await uniqueSlug("collection", slugIn, id);
    const productIds = [...new Set(formData.getAll("productIds").map(String))].slice(0, 200);
    const before = id ? await prisma.collection.findUnique({ where: { id }, select: { image: true } }) : null;
    if (id && !before) return fail("This collection no longer exists. It may have been deleted in another tab.");
    const data = { ...rest, slug, isActive: formData.get("isActive") === "on", showOnHome: formData.get("showOnHome") === "on" };
    try {
      await prisma.$transaction(async (tx) => {
        const saved = id ? await tx.collection.update({ where: { id }, data }) : await tx.collection.create({ data });
        await tx.collectionProduct.deleteMany({ where: { collectionId: saved.id } });
        const valid = productIds.length ? await tx.product.findMany({ where: { id: { in: productIds } }, select: { id: true } }) : [];
        const ok = new Set(valid.map((v) => v.id));
        const ordered = productIds.filter((x) => ok.has(x));
        if (ordered.length) await tx.collectionProduct.createMany({ data: ordered.map((productId, i) => ({ collectionId: saved.id, productId, sortOrder: i })) });
      });
    } catch (e) {
      if (code(e) === "P2002") return fail("Please fix the highlighted fields.", { slug: "That URL slug is already used by another collection" });
      throw e;
    }
    if (before?.image && before.image !== rest.image) await deleteUnusedImages([before.image]);
    flushStore();
    return okTo("/admin/collections", id ? "Collection saved" : "Collection created");
  });
}

export async function deleteCollection(_p: ActionState, formData: FormData): R {
  return adminAction("deleteCollection", async () => {
    const id = idOf(formData); if (!id) return NONE;
    const c = await prisma.collection.findUnique({ where: { id }, select: { image: true } });
    if (c) {
      try { await prisma.collection.delete({ where: { id } }); } catch (e) { if (code(e) !== "P2025") throw e; }
      await deleteUnusedImages([c.image]);
    }
    flushStore();
    return okTo("/admin/collections", c ? "Collection deleted. Its products are untouched." : "Collection was already deleted.");
  });
}

// ============================================================ learning hub articles
const articleSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(5, "Enter a title").max(110),
  slug: slugRule,
  excerpt: z.string().trim().min(20, "Write a short summary (at least 20 characters)").max(300),
  body: z.string().trim().min(100, "The article body is too short").max(60000),
  topic: optText(40),
  ageGroup: z.string().optional().transform((v) => v || null).refine((v) => v === null || AGE_GROUPS.some((a) => a.slug === v), "Unknown age group"),
  skill: z.string().optional().transform((v) => v || null).refine((v) => v === null || isSkillSlug(v), "Unknown skill"),
  coverImage: z.string().trim().optional().transform((v) => v || null).refine((v) => v === null || isImageRef(v), imgMsg),
  coverAlt: optText(160), seoTitle: optText(70), seoDescription: optText(170),
});

export async function saveArticle(_p: ActionState, formData: FormData): R {
  return adminAction("saveArticle", async () => {
    const raw = Object.fromEntries(formData) as Record<string, string>;
    const typedSlug = (raw.slug ?? "").trim();
    const p = articleSchema.safeParse({ ...raw, id: raw.id || undefined, slug: typedSlug || slugify(raw.title ?? "") || "article" });
    if (!p.success) return fail("Please fix the highlighted fields.", zodFieldErrors(p.error.issues));
    const { id, slug: slugIn, ...rest } = p.data;
    const slug = typedSlug ? slugIn : await uniqueSlug("article", slugIn, id);
    const productSlugs = [...new Set((raw.productSlugs ?? "").split(/[\s,]+/).map((x) => x.trim().toLowerCase()).filter(Boolean))].slice(0, 12);
    const publish = formData.get("isPublished") === "on";
    const before = id ? await prisma.article.findUnique({ where: { id }, select: { coverImage: true, publishedAt: true } }) : null;
    if (id && !before) return fail("This article no longer exists. It may have been deleted in another tab.");
    const data = { ...rest, slug, productSlugs, isPublished: publish, publishedAt: publish ? before?.publishedAt ?? new Date() : null };
    try {
      if (id) await prisma.article.update({ where: { id }, data }); else await prisma.article.create({ data });
    } catch (e) {
      if (code(e) === "P2002") return fail("Please fix the highlighted fields.", { slug: "That URL slug is already used by another article" });
      throw e;
    }
    if (before?.coverImage && before.coverImage !== rest.coverImage) await deleteUnusedImages([before.coverImage]);
    flushStore();
    return okTo("/admin/articles", id ? "Article saved" : "Article created");
  });
}

export async function deleteArticle(_p: ActionState, formData: FormData): R {
  return adminAction("deleteArticle", async () => {
    const id = idOf(formData); if (!id) return NONE;
    const a = await prisma.article.findUnique({ where: { id }, select: { coverImage: true } });
    if (a) {
      try { await prisma.article.delete({ where: { id } }); } catch (e) { if (code(e) !== "P2025") throw e; }
      await deleteUnusedImages([a.coverImage]);
    }
    flushStore();
    return okTo("/admin/articles", a ? "Article deleted." : "Article was already deleted.");
  });
}
