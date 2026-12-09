/** One JSON line per error. Technical detail goes here (server logs) and never to the browser. */
export function logError(event: string, err: unknown, ctx: Record<string, unknown> = {}) {
  const e = err as { name?: string; message?: string; code?: string; stack?: string } | null;
  console.error(
    JSON.stringify({
      level: "error",
      time: new Date().toISOString(),
      event,
      ...ctx,
      error: { name: e?.name, code: e?.code, message: e?.message ?? String(err), stack: e?.stack },
    })
  );
}
export function logWarn(event: string, ctx: Record<string, unknown> = {}) {
  console.warn(JSON.stringify({ level: "warn", time: new Date().toISOString(), event, ...ctx }));
}
