import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withTimeout } from "@/lib/async";
import { getEnvProblems } from "@/lib/env";

export const dynamic = "force-dynamic";

/** Liveness/readiness for uptime monitors. Public, so it reveals only booleans, never names or values. */
export async function GET() {
  let db = false;
  try { await withTimeout(prisma.$queryRaw`SELECT 1`, 4000, "health db check"); db = true; } catch { /* reported below */ }
  const configured = getEnvProblems().length === 0;
  const healthy = db && configured;
  return NextResponse.json({ status: healthy ? "ok" : "degraded", db, configured }, { status: healthy ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
