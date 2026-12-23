import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createRazorpayOrder } from "@/lib/razorpay";
import { checkoutSchema } from "@/lib/validators";
import { MAX_QTY_PER_ITEM, MIN_PRICE_PAISE, priceOrder } from "@/lib/constants";
import { validateCoupon } from "@/lib/coupons";
import { reserveCouponSlot } from "@/lib/couponReservation";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { apiError, apiFromException, tooLarge } from "@/lib/api";
import { describeError } from "@/lib/errors";
import { logError } from "@/lib/logger";
import crypto from "crypto";

export async function POST(req: Request) {
  // Each call creates a Razorpay order + DB row, so cap how fast one client can do it.
  if (!(await rateLimit(`checkout:${clientIp(req.headers)}`, 8, 10 * 60 * 1000))) {
    return apiError("Too many attempts. Please wait a few minutes.", 429);
  }
  if (tooLarge(req, 100_000)) return apiError("Request is too large.", 413);
  const parsed = checkoutSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError("Please check your details.", 400, { issues: parsed.error.flatten() });
  const { customer, items, couponCode, expectedTotal, gift, marketingOptIn } = parsed.data;

  try {
    // merge duplicate lines
    const qty = new Map<string, number>();
    for (const i of items) qty.set(i.productId, (qty.get(i.productId) ?? 0) + i.quantity);

    const products = await prisma.product.findMany({ where: { id: { in: [...qty.keys()] } } });
    const byId = new Map(products.map((p) => [p.id, p]));

    let subtotal = 0;
    const lines: { productId: string; name: string; price: number; quantity: number }[] = [];
    for (const [productId, quantity] of qty) {
      const p = byId.get(productId);
      if (!p || !p.isActive || p.price < MIN_PRICE_PAISE) return apiError("An item in your cart is no longer available.", 409);
      if (quantity > MAX_QTY_PER_ITEM) return apiError(`You can buy at most ${MAX_QTY_PER_ITEM} of ${p.name}.`, 400);
      if (p.stock < 1) return apiError(`${p.name} is out of stock.`, 409);
      if (p.stock < quantity) return apiError(`Only ${p.stock} left of ${p.name}.`, 409);
      subtotal += p.price * quantity;
      lines.push({ productId, name: p.name, price: p.price, quantity });
    }

    // The coupon is re-validated here (including first-order / per-customer rules); the amount the browser displayed is never trusted.
    let couponDiscount = 0;
    let couponId: string | null = null;
    let appliedCode: string | null = null;
    if (couponCode) {
      const c = await validateCoupon(couponCode, subtotal, { email: customer.email, phone: customer.phone });
      if (!c.ok) return apiError(c.error, 400);
      couponDiscount = c.discount; couponId = c.couponId; appliedCode = c.code;
    }

    const { shipping: shippingFee, prepaidDiscount, total } = priceOrder(subtotal, couponDiscount);

    // If prices/coupon changed since the page was drawn, tell the customer instead of charging a different amount.
    if (expectedTotal !== undefined && expectedTotal !== total) {
      return apiError("Prices or offers changed since you opened this page. Please review the updated total and try again.", 409, { total });
    }

    // razorpayOrderId is required+unique on Order, so create the Razorpay order first (15s timeout).
    let rzp: Awaited<ReturnType<typeof createRazorpayOrder>>;
    try {
      rzp = await createRazorpayOrder(total, crypto.randomUUID().slice(0, 36));
    } catch (e) {
      logError("checkout.razorpay_order", e);
      const d = describeError(e);
      return apiError(d.code === "TIMEOUT" ? "The payment gateway is taking too long. Please try again in a moment." : "Could not start payment. Please try again.", d.code === "TIMEOUT" ? 504 : 502);
    }

    // Reserving the coupon slot and creating the order happen in one transaction, so a usage-limited coupon cannot be over-issued by concurrent checkouts.
    const order = await prisma.$transaction(async (tx) => {
      if (couponId) await reserveCouponSlot(tx, couponId, { email: customer.email, phone: customer.phone });
      return tx.order.create({
        data: {
          ...customer,
          addressLine2: customer.addressLine2 || null,
          subtotal, discount: couponDiscount, prepaidDiscount, couponId, couponCode: appliedCode, shippingFee, total,
          isGift: !!gift, giftNote: gift?.note || null, marketingOptIn: marketingOptIn === true,
          razorpayOrderId: rzp.id,
          items: { create: lines },
        },
      });
    }, { maxWait: 5000, timeout: 15000 });

    return NextResponse.json({
      orderId: order.id,
      accessToken: order.accessToken,
      razorpayOrderId: rzp.id,
      amount: total,
      currency: "INR",
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (e) {
    return apiFromException("checkout.failed", e);
  }
}
