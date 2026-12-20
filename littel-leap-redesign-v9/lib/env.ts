/** Pure check so it can be unit-tested; reportEnvProblems() logs at server start. */
export function getEnvProblems(env: Record<string, string | undefined> = process.env): string[] {
  const p: string[] = [];
  const need = ["DATABASE_URL", "RAZORPAY_KEY_ID", "NEXT_PUBLIC_RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET", "RAZORPAY_WEBHOOK_SECRET", "NEXT_PUBLIC_SITE_URL"];
  for (const k of need) if (!env[k]) p.push(`${k} is not set`);
  if (env.RAZORPAY_KEY_ID && env.NEXT_PUBLIC_RAZORPAY_KEY_ID && env.RAZORPAY_KEY_ID !== env.NEXT_PUBLIC_RAZORPAY_KEY_ID) p.push("RAZORPAY_KEY_ID and NEXT_PUBLIC_RAZORPAY_KEY_ID differ");
  if ((env.SESSION_SECRET ?? "").length < 32) p.push("SESSION_SECRET must be 32+ characters");
  if ((env.ADMIN_PASSWORD ?? "").length < 12) p.push("ADMIN_PASSWORD must be 12+ characters");
  if (env.SESSION_SECRET && env.SESSION_SECRET === env.ADMIN_PASSWORD) p.push("SESSION_SECRET must differ from ADMIN_PASSWORD");
  if ((env.CRON_SECRET ?? "").length < 16) p.push("CRON_SECRET must be 16+ characters (abandoned-order cleanup is disabled without it)");
  if (env.NODE_ENV === "production") {
    if (env.NEXT_PUBLIC_SITE_URL && !env.NEXT_PUBLIC_SITE_URL.startsWith("https://")) p.push("NEXT_PUBLIC_SITE_URL should be https:// in production");
    if (env.RAZORPAY_KEY_ID?.startsWith("rzp_test_")) p.push("Production is configured with a Razorpay test key; use live credentials only after completing test-mode checks");
    if (env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.startsWith("rzp_test_")) p.push("Production public Razorpay key is a test key; configure the live key before launch");
    try {
      const site = new URL(env.NEXT_PUBLIC_SITE_URL ?? "");
      if (site.protocol !== "https:") p.push("NEXT_PUBLIC_SITE_URL must use HTTPS in production");
    } catch {
      p.push("NEXT_PUBLIC_SITE_URL must be a valid absolute URL");
    }
  }
  return p;
}

/** Not fatal (the shop works and orders are queued), but customers get no emails until fixed. */
export function getEnvWarnings(env: Record<string, string | undefined> = process.env): string[] {
  const w: string[] = [];
  if (!env.RESEND_API_KEY) w.push("RESEND_API_KEY is not set: order emails stay queued until it is (see EMAIL_SETUP.md)");
  if (!env.EMAIL_FROM) w.push("EMAIL_FROM is not set: order emails stay queued until it is");
  if (!env.NEXT_PUBLIC_SUPPORT_EMAIL) w.push("NEXT_PUBLIC_SUPPORT_EMAIL is not set: customers cannot reply to order emails");
  if (env.NODE_ENV === "production" && !(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN)) {
    w.push("UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN not set: rate limits (admin login, checkout, coupons) are per-instance only");
  }
  return w;
}

export function reportEnvProblems() {
  if (process.env.NODE_ENV !== "production" || process.env.NEXT_PHASE === "phase-production-build") return;
  for (const msg of getEnvProblems()) console.error(JSON.stringify({ level: "error", event: "env.invalid", message: msg }));
  for (const msg of getEnvWarnings()) console.warn(JSON.stringify({ level: "warn", event: "env.warning", message: msg }));
}
