import { NextResponse } from "next/server";
import { isPincode, parsePostalResponse } from "@/lib/pincode";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { logWarn } from "@/lib/logger";

// Convenience only: fills City and State from the pincode. If the lookup fails the customer just types them.
// Called from our server (not the browser) so the strict Content-Security-Policy stays untouched.
export async function GET(req: Request, { params }: { params: Promise<{ pin: string }> }) {
  const { pin } = await params;
  if (!isPincode(pin)) return NextResponse.json({ error: "Invalid pincode" }, { status: 400 });
  if (!(await rateLimit(`pin:${clientIp(req.headers)}`, 40, 10 * 60 * 1000))) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3500);
  try {
    const r = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: ctrl.signal, next: { revalidate: 60 * 60 * 24 * 30 } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const info = parsePostalResponse(await r.json());
    if (!info) return NextResponse.json({ error: "Not found" }, { status: 404, headers: { "Cache-Control": "public, max-age=3600" } });
    return NextResponse.json(info, { headers: { "Cache-Control": "public, max-age=86400" } });
  } catch (e) {
    logWarn("pincode.lookup_failed", { reason: (e as Error)?.message });
    return NextResponse.json({ error: "Lookup unavailable" }, { status: 502 });
  } finally {
    clearTimeout(timer);
  }
}
