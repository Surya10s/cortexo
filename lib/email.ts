
/**
 * Transactional Email Service — Resend
 *
 * Supports:
 * - Order confirmation
 * - Order shipped
 * - Review request
 *
 * No SDK required. Uses native fetch.
 */

export type NotificationKind =
  | "ORDER_CONFIRMED"
  | "ORDER_SHIPPED"
  | "REVIEW_REQUEST";

export type EmailMessage = {
  subject: string;
  html: string;
  text: string;
};

export type SendResult =
  | {
      ok: true;
      messageId: string;
    }
  | {
      ok: false;
      error: string;
      retryable: boolean;
      status?: number;
    };

type Env = Record<string, string | undefined>;

export type EmailConfig = {
  apiKey: string;
  from: string;
  replyTo?: string;
};

type ResendResponse = {
  id?: string;
  name?: string;
  message?: string;
};

const RESEND_API_URL = "https://api.resend.com/emails";
const EMAIL_TIMEOUT_MS = 10_000;

/**
 * Errors that should not be retried without fixing the request.
 */
const PERMANENT_ERRORS = new Set([
  "validation_error",
  "missing_required_field",
  "invalid_parameter",
  "invalid_from_address",
  "invalid_to_address",
  "invalid_api_key",
  "restricted_api_key",
  "missing_api_key",
  "invalid_access",
  "security_error",
  "not_found",
  "method_not_allowed",
]);

/**
 * Basic email validation.
 */
export function isValidEmail(email: string): boolean {
  const value = email.trim();

  return (
    value.length <= 254 &&
    /^[^\s@<>"]+@[^\s@<>]+\.[^\s@<>]+$/.test(value)
  );
}

/**
 * Validates a sender address in:
 * Name <email@domain.com>
 * or
 * email@domain.com
 */
function isValidSender(sender: string): boolean {
  const value = sender.trim();

  const match = value.match(
    /^(?:[^<>]+<([^<>]+)>|([^<>]+))$/
  );

  if (!match) return false;

  const address = (match[1] || match[2]).trim();

  return isValidEmail(address);
}

/**
 * Reads Resend configuration from environment variables.
 */
export function getEmailConfig(
  env: Env = process.env
): EmailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.EMAIL_FROM?.trim();
  const replyTo = env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim();

  if (!apiKey || !from) {
    return null;
  }

  if (!isValidSender(from)) {
    return null;
  }

  if (replyTo && !isValidEmail(replyTo)) {
    return null;
  }

  return {
    apiKey,
    from,
    replyTo: replyTo || undefined,
  };
}

/**
 * Sends a transactional email through Resend.
 */
export async function sendEmail(
  to: string,
  msg: EmailMessage,
  cfg: EmailConfig | null = getEmailConfig(),
  fetchImpl: typeof fetch = fetch
): Promise<SendResult> {

  // Validate recipient.
  if (!isValidEmail(to)) {
    return {
      ok: false,
      error: "Invalid recipient email address",
      retryable: false,
    };
  }

  // Validate message.
  if (
    !msg ||
    !msg.subject?.trim() ||
    !msg.html?.trim() ||
    !msg.text?.trim()
  ) {
    return {
      ok: false,
      error: "Invalid email message",
      retryable: false,
    };
  }

  // Validate configuration.
  if (!cfg) {
    return {
      ok: false,
      error: "Email is not configured correctly. Check RESEND_API_KEY and EMAIL_FROM.",
      retryable: false,
    };
  }

  if (!cfg.apiKey.trim() || !isValidSender(cfg.from)) {
    return {
      ok: false,
      error: "Invalid Resend API configuration",
      retryable: false,
    };
  }

  if (cfg.replyTo && !isValidEmail(cfg.replyTo)) {
    return {
      ok: false,
      error: "Invalid reply-to email address",
      retryable: false,
    };
  }

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, EMAIL_TIMEOUT_MS);

  try {
    const response = await fetchImpl(RESEND_API_URL, {
      method: "POST",

      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        from: cfg.from,
        to: [to.trim()],
        subject: msg.subject.trim(),
        html: msg.html,
        text: msg.text,

        ...(cfg.replyTo
          ? { reply_to: cfg.replyTo }
          : {}),
      }),

      signal: controller.signal,
    });

    const data = (await response
      .json()
      .catch(() => null)) as ResendResponse | null;

    // Successful response.
    if (response.ok && data?.id) {
      return {
        ok: true,
        messageId: data.id,
      };
    }

    // Classify errors.
    const status = response.status;
    const errorName = data?.name ?? "";
    const errorMessage =
      data?.message ?? `HTTP ${status}`;

    const retryable =
      status === 429 ||
      status >= 500 ||
      (!PERMANENT_ERRORS.has(errorName) &&
        ![400, 401, 403, 404, 422].includes(status));

    return {
      ok: false,
      error: `${errorName || status}: ${errorMessage}`.slice(
        0,
        300
      ),
      retryable,
      status,
    };

  } catch (error) {

    const err = error as Error;

    if (err.name === "AbortError") {
      return {
        ok: false,
        error: "Resend API request timed out",
        retryable: true,
      };
    }

    return {
      ok: false,
      error: `Network error: ${err.message || "Unknown error"}`.slice(
        0,
        300
      ),
      retryable: true,
    };

  } finally {
    clearTimeout(timeout);
  }
}
