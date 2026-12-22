import { NextResponse } from "next/server";
import { cleanupAbandonedOrders, reconcileUnpaidOrders } from "@/lib/orders";
import { reconcilePendingRefunds } from "@/lib/refunds";
import { constEq } from "@/lib/session";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Call daily from a scheduler: GET /api/cron/cleanup with header "Authorization: Bearer <CRON_SECRET>".
// (Vercel Cron sends this header automatically when CRON_SECRET is set.)
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const given = req.headers.get("authorization") ?? "";
  if (!secret || secret.length < 16 || !constEq(given, `Bearer ${secret}`)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  // Look for missed payments before anything is written off as abandoned.
  const payments = await reconcileUnpaidOrders({ olderThanMin: 10, newerThanMin: 3 * 24 * 60, take: 60 }).catch(() => ({ paymentsChecked: 0, paymentsRecovered: 0 }));
  const orders = await cleanupAbandonedOrders();
  const refunds = await reconcilePendingRefunds().catch(() => ({ refundsChecked: 0 }));
  return NextResponse.json({ ...payments, ...orders, ...refunds });
}
