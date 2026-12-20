import { NextResponse } from "next/server";
import { processOutbox } from "@/lib/notifications";
import { constEq } from "@/lib/session";
import { apiFromException } from "@/lib/api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

// Call every 5 minutes: GET /api/cron/notifications with header "Authorization: Bearer <CRON_SECRET>".
// Sends emails that are due (retries) and queues any that were missed.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const given = req.headers.get("authorization") ?? "";
  if (!secret || secret.length < 16 || !constEq(given, `Bearer ${secret}`)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    return NextResponse.json(await processOutbox());
  } catch (e) {
    return apiFromException("cron.notifications", e);
  }
}
