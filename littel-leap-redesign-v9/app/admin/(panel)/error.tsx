"use client";

// Keeps the admin sidebar visible when a single page fails, instead of blanking the whole panel.
export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="card mx-auto mt-10 max-w-md p-6 text-center">
      <h1 className="text-lg font-semibold">This page failed to load</h1>
      <p className="mt-2 text-sm text-muted">Try again. If it keeps happening, check the server logs{error.digest ? ` (ref ${error.digest})` : ""}.</p>
      <button onClick={reset} className="btn btn-primary mt-4">Try again</button>
    </div>
  );
}
