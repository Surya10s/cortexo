import { z } from "zod";
import { GIFT_NOTE_MAX, MAX_QTY_PER_ITEM } from "./constants";

/** Control characters (e.g. NUL) never belong in an address, and Postgres rejects NUL outright. */
const line = () => z.string().trim().regex(/^[^\u0000-\u001F\u007F]*$/, "Please remove unusual characters");
const recordId = z.string().min(1).max(64).regex(/^[A-Za-z0-9_-]+$/);

export const customerSchema = z.object({
  customerName: line().min(2, "Enter your name").max(100),
  email: z.string().trim().toLowerCase().max(254).email("Enter a valid email"),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  addressLine1: line().min(5, "Enter your address").max(200),
  addressLine2: line().max(200).optional().or(z.literal("")),
  city: line().min(2).max(80),
  state: line().min(2).max(80),
  pincode: z.string().trim().regex(/^\d{6}$/, "Enter a 6-digit pincode"),
});

export const cartItemSchema = z.object({
  productId: recordId,
  quantity: z.number().int().min(1).max(MAX_QTY_PER_ITEM),
});

export const checkoutSchema = z.object({
  customer: customerSchema,
  items: z.array(cartItemSchema).min(1).max(50),
  couponCode: z.string().trim().max(40).optional(),
  gift: z.object({ note: z.string().trim().max(GIFT_NOTE_MAX).regex(/^[^\u0000-\u0009\u000B-\u001F\u007F]*$/, "Please remove unusual characters") }).optional(),
  marketingOptIn: z.boolean().optional(),
  // What the browser showed the customer; the server rejects the request if its own maths differs.
  expectedTotal: z.number().int().optional(),
});

export const verifySchema = z.object({
  razorpay_order_id: z.string().min(1).max(100),
  razorpay_payment_id: z.string().min(1).max(100),
  razorpay_signature: z.string().min(1).max(200),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type CustomerInput = z.infer<typeof customerSchema>;

export const couponCheckSchema = z.object({
  code: z.string().trim().min(1).max(40),
  items: z.array(cartItemSchema).min(1).max(50),
  email: z.string().trim().toLowerCase().max(254).optional(),
  phone: z.string().trim().max(15).optional(),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  orderId: z.string().min(1),
  token: z.string().min(1),
  rating: z.coerce.number().int().min(1, "Choose a star rating").max(5),
  authorName: z.string().trim().min(2, "Enter your name").max(40),
  title: z.string().trim().max(100).optional(),
  body: z.string().trim().min(10, "Please write at least 10 characters").max(2000),
});
