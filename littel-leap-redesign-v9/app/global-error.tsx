"use client";
import { themeCss } from "@/theme/theme.config";

// Last-resort boundary: replaces the root layout, so it carries its own <html>/<body> and theme variables.
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <head><style dangerouslySetInnerHTML={{ __html: themeCss() }} /></head>
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "rgb(var(--color-canvas))", color: "rgb(var(--color-ink))" }}>
        <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", textAlign: "center", padding: 24 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>Something went wrong</h1>
            <p style={{ marginTop: 8, color: "rgb(var(--color-ink-soft))" }}>Please try again in a moment.</p>
            <button
              onClick={reset}
              style={{ marginTop: 16, padding: "10px 20px", border: 0, borderRadius: 8, fontWeight: 600, cursor: "pointer", background: "rgb(var(--color-primary))", color: "rgb(var(--color-on-primary))" }}
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
