import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, verifyToken } from "./session";

// Every admin page AND server action must call this. Middleware is only a first layer:
// a layout does not re-run on every client navigation, so it cannot be the only check.
export async function requireAdmin() {
  const store = await cookies();
  if (!(await verifyToken(store.get(COOKIE)?.value))) redirect("/admin/login");
}
