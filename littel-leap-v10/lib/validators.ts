import { z } from "zod";
import { MAX_QTY_PER_ITEM } from "./constants";

export const customerSchema = z.object({
  customerName: z.string().trim().min(2, "Enter your name").max(100),
  email: z.string().trim().toLowerCase().max(254).email("Enter a valid email"),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  addressLine1: z.string().trim().min(5, "Enter your address").max(200),
  addressLine2: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().trim().regex(/^\d{6}$/, "Enter a 6-digit pincode"),
});

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(MAX_QTY_PER_ITEM),
});

export const checkoutSchema = z.object({
  customer: customerSchema,
  items: z.array(cartItemSchema).min(1).max(50),
  couponCode: z.string().trim().max(40).optional(),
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
