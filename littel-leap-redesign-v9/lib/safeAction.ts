import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, verifyToken } from "./session";
import { fail, type ActionState } from "./actionResult";
import { describeError, isFrameworkSignal } from "./errors";
import { logError } from "./logger";

/**
 * Wraps every admin server action: re-checks the session (never trust middleware alone), and turns any
 * unexpected exception into a safe message while logging the real one. redirect()/notFound() pass through.
 */
export async function adminAction(event: string, fn: () => Promise<NonNullable<ActionState>>): Promise<NonNullable<ActionState>> {
  if (!(await verifyToken((await cookies()).get(COOKIE)?.value))) redirect("/admin/login?error=expired");
  try {
    return await fn();
  } catch (e) {
    if (isFrameworkSignal(e)) throw e;
    logError(`admin.${event}`, e);
    return fail(describeError(e).message);
  }
}
