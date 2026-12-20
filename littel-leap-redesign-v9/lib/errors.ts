/** Turns any thrown value into a safe, user-facing message + HTTP status. Never leaks internals. */
export type ErrorCode = "VALIDATION" | "NOT_FOUND" | "CONFLICT" | "UNAVAILABLE" | "TIMEOUT" | "ERROR";

export class AppError extends Error {
  constructor(message: string, public code: ErrorCode = "ERROR", public status = 500) {
    super(message);
    this.name = "AppError";
  }
}
export class TimeoutError extends Error {
  constructor(label: string) {
    super(`${label} timed out`);
    this.name = "TimeoutError";
  }
}

/** redirect() / notFound() work by throwing; those must pass through untouched. */
export function isFrameworkSignal(e: unknown): boolean {
  const d = (e as { digest?: unknown } | null)?.digest;
  return typeof d === "string" && (d.startsWith("NEXT_REDIRECT") || d === "NEXT_NOT_FOUND" || d.startsWith("NEXT_HTTP_ERROR_FALLBACK"));
}

const DB_DOWN = new Set(["P1001", "P1002", "P1008", "P1017", "P2024"]);

export function describeError(e: unknown): { message: string; code: ErrorCode; status: number } {
  if (e instanceof AppError) return { message: e.message, code: e.code, status: e.status };
  if (e instanceof TimeoutError || (e as Error | null)?.name === "TimeoutError") {
    return { message: "The request took too long. Please try again.", code: "TIMEOUT", status: 504 };
  }
  const x = e as { code?: string; name?: string } | null;
  if (x?.code === "P2002") return { message: "That value already exists.", code: "CONFLICT", status: 409 };
  if (x?.code === "P2025") return { message: "That record no longer exists. Reload the page.", code: "NOT_FOUND", status: 404 };
  if (x?.code === "P2003") return { message: "That record is linked to other data and cannot be changed this way.", code: "CONFLICT", status: 409 };
  if (x?.code === "P2034") return { message: "The system was busy with another change. Please try again.", code: "CONFLICT", status: 409 };
  if ((x?.code && DB_DOWN.has(x.code)) || x?.name === "PrismaClientInitializationError") {
    return { message: "The database is temporarily unavailable. Please try again in a moment.", code: "UNAVAILABLE", status: 503 };
  }
  return { message: "Something went wrong on our side. Please try again.", code: "ERROR", status: 500 };
}
