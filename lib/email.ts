/**
 * Transactional email through Resend (https://resend.com), called over plain HTTPS so there is no SDK to maintain.
 * To use another provider (SES, Postmark, SMTP relay...), replace only sendEmail() below.
 */
export type NotificationKind = "ORDER_CONFIRMED" | "ORDER_SHIPPED" | "REVIEW_REQUEST";

export type EmailMessage = { subject: string; html: string; text: string };

export type SendResult =
  | { ok: true; messageId: string }
  | { ok: false; error: string; retryable: boolean };

type Env = Record<string, string | undefined>;
export type EmailConfig = { apiKey: string; from: string; replyTo?: string };

export function getEmailConfig(env: Env = process.env): EmailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.EMAIL_FROM?.trim();
  if (!apiKey || !from) return null;
  return { apiKey, from, replyTo: env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || undefined };
}

export const isValidEmail = (e: string) => e.length <= 254 && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(e);

/** Resend error names that retrying cannot fix. Anything else (rate limit, outage, network) is retried. */
const PERMANENT = new Set([
  "validation_error", "missing_required_field", "invalid_parameter", "invalid_from_address", "invalid_to_address",
  "invalid_api_key", "restricted_api_key", "missing_api_key", "invalid_access", "security_error", "not_found", "method_not_allowed",
]);

export async function sendEmail(
  to: string, msg: EmailMessage, cfg: EmailConfig | null = getEmailConfig(), fetchImpl: typeof fetch = fetch,
): Promise<SendResult> {
  if (!cfg) return { ok: false, error: "Email is not configured (RESEND_API_KEY / EMAIL_FROM)", retryable: true };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10_000);
  try {
    const res = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: cfg.from, to: [to], subject: msg.subject, html: msg.html, text: msg.text, ...(cfg.replyTo ? { reply_to: cfg.replyTo } : {}) }),
      signal: ctrl.signal,
    });
    const data = (await res.json().catch(() => null)) as { id?: string; name?: string; message?: string } | null;
    if (res.ok && data?.id) return { ok: true, messageId: data.id };
    const transient = res.status === 429 || res.status >= 500;
    const permanent = !transient && (PERMANENT.has(data?.name ?? "") || [400, 401, 403, 404, 422].includes(res.status));
    return { ok: false, error: `${data?.name ?? res.status}: ${data?.message ?? `HTTP ${res.status}`}`.slice(0, 300), retryable: !permanent };
  } catch (e) {
    const aborted = (e as Error)?.name === "AbortError";
    return { ok: false, error: aborted ? "Email API timed out" : `Network error: ${(e as Error)?.message ?? e}`.slice(0, 300), retryable: true };
  } finally {
    clearTimeout(timer);
  }
}
