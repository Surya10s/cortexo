import { logWarn } from "./logger";

// Rate limiter.
//  * With UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN set, counters live in Redis and are shared by every
//    server instance / serverless invocation (fixed window per key).
//  * Without them, or if Redis is unreachable, it falls back to a per-instance in-memory window so the shop
//    keeps working (limits are then best-effort only). A warning is logged at most once a minute.
const hits = new Map<string, number[]>();

function memoryLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
  }
  return true;
}

function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim().replace(/\/+$/, "");
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  return url && token ? { url, token } : null;
}

let lastWarn = 0;
function warnFallback(reason: string) {
  const now = Date.now();
  if (now - lastWarn < 60_000) return;
  lastWarn = now;
  logWarn("ratelimit.redis_unavailable", { reason });
}

type RedisReply = { result?: unknown; error?: string };

async function redisPipeline(cfg: { url: string; token: string }, commands: unknown[][]): Promise<RedisReply[]> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 1500); // never let the limiter slow checkout down
  try {
    const res = await fetch(`${cfg.url}/pipeline`, {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(commands),
      signal: ctrl.signal,
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const out = (await res.json()) as RedisReply[];
    if (!Array.isArray(out)) throw new Error("bad reply");
    return out;
  } finally {
    clearTimeout(timer);
  }
}

/** true = allowed, false = over the limit. Never throws. */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const cfg = redisConfig();
  if (!cfg) return memoryLimit(key, limit, windowMs);
  const k = `rl:${key}`;
  try {
    const [incr, ttl] = await redisPipeline(cfg, [["INCR", k], ["PTTL", k]]);
    const count = Number(incr?.result);
    if (incr?.error || !Number.isFinite(count)) throw new Error(incr?.error ?? "bad INCR reply");
    // First hit in a window (or a key that somehow lost its TTL): start the window. Self-healing, so a key can never become a permanent block.
    if (count === 1 || Number(ttl?.result) < 0) await redisPipeline(cfg, [["PEXPIRE", k, windowMs]]);
    return count <= limit;
  } catch (e) {
    warnFallback((e as Error)?.message ?? String(e));
    return memoryLimit(key, limit, windowMs);
  }
}

/** For tests only. */
export function _resetRateLimitForTests() {
  hits.clear();
  lastWarn = 0;
}

export function clientIp(h: Headers): string {
  // Platform-set headers first (Vercel / Cloudflare overwrite these); x-forwarded-for's first entry is client-supplied on some hosts.
  return (
    h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("cf-connecting-ip")?.trim() ||
    h.get("x-real-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
