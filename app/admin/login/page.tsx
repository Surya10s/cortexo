import { login } from "../actions";
import { authConfigured } from "@/lib/session";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const configured = authConfigured();
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">Store admin</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Sign in</h1>

        {!configured && (
          <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            Admin login is not set up. In your <code>.env</code> add <code>ADMIN_PASSWORD</code> (12+ characters) and{" "}
            <code>SESSION_SECRET</code> (32+ characters, different from the password), then restart the server.
          </p>
        )}

        <form action={login} className="mt-5 space-y-4">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Password</span>
            <input type="password" name="password" required autoFocus autoComplete="current-password" disabled={!configured}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 disabled:bg-stone-100" />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error === "rate" ? "Too many attempts. Try again in 15 minutes." : error === "config" ? "Admin login is not configured." : error === "expired" ? "Your session expired. Please sign in again." : "Incorrect password."}
            </p>
          )}
          <button disabled={!configured} className="w-full rounded-lg bg-black px-4 py-2.5 font-semibold text-white transition hover:bg-stone-800 disabled:opacity-50">Sign in</button>
        </form>
      </div>
    </div>
  );
}
