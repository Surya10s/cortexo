import { login } from "../actions";
import { authConfigured } from "@/lib/session";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const configured = authConfigured();
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-7 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Store admin</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Sign in</h1>

        {!configured && (
          <p role="alert" className="mt-4 rounded-lg bg-warning-soft p-3 text-sm text-amber-900">
            Admin login is not set up. In your <code>.env</code> add <code>ADMIN_PASSWORD</code> (12+ characters) and{" "}
            <code>SESSION_SECRET</code> (32+ characters, different from the password), then restart the server.
          </p>
        )}

        <form action={login} className="mt-5 space-y-4">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Password</span>
            <input type="password" name="password" required autoFocus autoComplete="current-password" disabled={!configured}
              className="w-full rounded-lg border border-line-strong px-3 py-2 focus:border-primary focus:outline-none focus:ring-2 focus:ring-ink/10 disabled:bg-surface-alt" />
          </label>
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error === "rate" ? "Too many attempts. Try again in 15 minutes." : error === "config" ? "Admin login is not configured." : error === "expired" ? "Your session expired. Please sign in again." : "Incorrect password."}
            </p>
          )}
          <button disabled={!configured} className="w-full rounded-lg bg-primary px-4 py-2.5 font-semibold text-white transition hover:bg-primary-dark disabled:opacity-50">Sign in</button>
        </form>
      </div>
    </div>
  );
}
