import { NextResponse } from "next/server";
import { describeError } from "./errors";
import { logError } from "./logger";

/** Every API error has the same shape: { error: string, ...extra }. */
export const apiError = (error: string, status: number, extra: Record<string, unknown> = {}) =>
  NextResponse.json({ error, ...extra }, { status });

/** Log the real exception server-side; send only a safe message to the client. */
export function apiFromException(event: string, e: unknown, ctx: Record<string, unknown> = {}) {
  const d = describeError(e);
  logError(event, e, ctx);
  return apiError(d.message, d.status);
}

/** Reject oversized bodies before parsing them. */
export function tooLarge(req: Request, maxBytes: number) {
  const n = Number(req.headers.get("content-length") ?? 0);
  return Number.isFinite(n) && n > maxBytes;
}
