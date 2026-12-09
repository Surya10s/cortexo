"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="mt-2 text-stone-600">Please try again. If it keeps happening, come back in a few minutes.</p>
      <button onClick={reset} className="mt-4 rounded-md bg-stone-900 px-5 py-2 text-white">Try again</button>
    </div>
  );
}
