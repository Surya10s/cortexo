"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { rememberOrder } from "@/lib/orderAccess";
import { rateLimit, clientIp } from "@/lib/rateLimit";

export async function trackOrder(formData: FormData) {
  if (!(await rateLimit(`track:${clientIp(await headers())}`, 10, 15 * 60 * 1000))) redirect("/track?error=rate");
  const num = parseInt(String(formData.get("orderNumber") ?? "").replace(/\D/g, ""), 10);
  const contact = String(formData.get("contact") ?? formData.get("email") ?? "").trim().slice(0, 254);
  if (!Number.isInteger(num) || num < 1 || num > 2_000_000_000 || !contact) redirect("/track?error=1");
  // A mobile number (any common format: 98xxxxxxxx, +91 98xxx, 091...) or an email.
  const digits = contact.replace(/\D/g, "");
  const phone = contact.includes("@") ? null : digits.length >= 10 ? digits.slice(-10) : null;
  if (!contact.includes("@") && !phone) redirect("/track?error=1");
  const order = await prisma.order.findFirst({
    where: { orderNumber: num, ...(phone ? { phone } : { email: { equals: contact, mode: "insensitive" } }) },
    select: { id: true, accessToken: true },
  });
  // Same message whether the number or the email was wrong, so nobody can probe for valid orders.
  if (!order) redirect("/track?error=1");
  await rememberOrder(order.id, order.accessToken);
  redirect(`/order/success?orderId=${order.id}`);
}
