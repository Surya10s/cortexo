import { NextResponse } from "next/server";
import { apiError, apiFromException } from "@/lib/api";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { getSuggestions } from "@/lib/data";

// Search-as-you-type. Public + hits the database, so it is rate limited and the query is capped at 60 chars.
export async function GET(req: Request) {
  if (!(await rateLimit(`suggest:${clientIp(req.headers)}`, 120, 60 * 1000))) return apiError("Too many requests. Please slow down.", 429);
  const q = new URL(req.url).searchParams.get("q") ?? "";
  try {
    const data = await getSuggestions(q);
    return NextResponse.json(data, { headers: { "Cache-Control": "private, max-age=30" } });
  } catch (e) {
    return apiFromException("search.suggest", e);
  }
}
