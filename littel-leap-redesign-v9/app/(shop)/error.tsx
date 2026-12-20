"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="text-center">
      <h1 className="font-heading text-3xl font-extrabold tracking-[-0.01em]">Something went wrong</h1>
      <p className="mt-2 text-ink-soft">Please try again. If it keeps happening, come back in a few minutes.</p>
      <button onClick={reset} className="btn btn-primary mt-4">Try again</button>
    </div>
  );
}
