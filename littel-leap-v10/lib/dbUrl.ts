/**
 * Connection pool settings.
 *
 * Hosts and DB integrations (Vercel + Supabase, Neon, guides) often put `connection_limit=1` in DATABASE_URL.
 * With one connection, every query on a page waits in a single queue; a page that runs ~10 queries (layout +
 * page) then times out with P2024 "Timed out fetching a new connection from the connection pool", both during
 * `next build` (many pages render at once) and on cold requests in production.
 *
 * Here the pool is normalised once, whatever the URL says:
 *  - connection_limit: DB_CONNECTION_LIMIT, else the URL's value, raised to at least DB_MIN_CONNECTIONS (default 5).
 *    Safe with Supabase's transaction pooler (port 6543), which multiplexes many client connections.
 *  - pool_timeout / connect_timeout: sensible defaults when the URL sets none.
 *  - pgbouncer=true is added for Supabase's transaction pooler (port 6543) so Prisma does not use prepared
 *    statements that the pooler cannot keep.
 */
export function poolUrl(raw: string | undefined): string | undefined {
  if (!raw) return raw;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return raw; // let Prisma report the malformed URL itself
  }
  const p = url.searchParams;
  const int = (v: string | null | undefined) => {
    const n = Number.parseInt(v ?? "", 10);
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };

  const explicit = int(process.env.DB_CONNECTION_LIMIT);
  const min = int(process.env.DB_MIN_CONNECTIONS) ?? 5;
  const fromUrl = int(p.get("connection_limit"));
  const limit = explicit ?? Math.max(fromUrl ?? min, min);
  p.set("connection_limit", String(limit));

  if (!p.has("pool_timeout")) p.set("pool_timeout", "20");
  if (!p.has("connect_timeout")) p.set("connect_timeout", "15");
  if (url.port === "6543" && url.hostname.endsWith("pooler.supabase.com") && !p.has("pgbouncer")) p.set("pgbouncer", "true");

  return url.toString();
}
