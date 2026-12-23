import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import type { OrderStatus } from "@prisma/client";

export const dynamic = "force-dynamic";
const STATUSES = ["PENDING", "PAID", "FAILED", "SHIPPED", "DELIVERED", "CANCELLED"];

// Spreadsheet apps run cells starting with = + - @ as formulas, so neutralise them.
const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  await requireAdmin();
  const st = new URL(req.url).searchParams.get("status") ?? "";
  const orders = await prisma.order.findMany({
    where: STATUSES.includes(st) ? { status: st as OrderStatus } : undefined,
    include: { items: true }, orderBy: { createdAt: "desc" }, take: 5000,
  });
  const head = ["Order", "Date", "Status", "Name", "Email", "Phone", "Address", "City", "State", "Pincode", "Items", "Subtotal", "Coupon discount", "Coupon", "Shipping", "Prepaid discount", "Total", "Carrier", "Tracking", "Gift", "Gift message", "Wants offers by email"];
  const rows = orders.map((o) => [
    o.orderNumber, o.createdAt.toISOString(), o.status, o.customerName, o.email, o.phone,
    [o.addressLine1, o.addressLine2].filter(Boolean).join(", "), o.city, o.state, o.pincode,
    o.items.map((i) => `${i.name} x${i.quantity}`).join("; "),
    o.subtotal / 100, o.discount / 100, o.couponCode ?? "", o.shippingFee / 100, o.prepaidDiscount / 100, o.total / 100, o.trackingCarrier ?? "", o.trackingNumber ?? "", o.isGift ? "Yes" : "", o.giftNote ?? "", o.marketingOptIn ? "Yes" : "No",
  ]);
  const csv = [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  return new Response("\ufeff" + csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="orders.csv"', "Cache-Control": "no-store" },
  });
}
