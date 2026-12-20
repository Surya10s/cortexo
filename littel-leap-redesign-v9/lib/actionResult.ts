/** Result returned by every admin server action. Success navigation uses redirect() + ?ok= instead. */
export type ActionState = {
  ok: boolean;
  message: string;
  /** field name -> message, shown under the matching input */
  fieldErrors?: Record<string, string>;
} | null;

export const ok = (message: string): NonNullable<ActionState> => ({ ok: true, message });
export const fail = (message: string, fieldErrors?: Record<string, string>): NonNullable<ActionState> => ({
  ok: false,
  message,
  ...(fieldErrors && Object.keys(fieldErrors).length ? { fieldErrors } : {}),
});

/** First message per field from a zod error's issues. */
export function zodFieldErrors(issues: { path: (string | number)[]; message: string }[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of issues) {
    const key = String(i.path[0] ?? "form");
    if (!(key in out)) out[key] = i.message;
  }
  return out;
}
