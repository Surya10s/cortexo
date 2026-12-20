"use client";
import { useRef, useState } from "react";
import { imageSrcSet, optimizeImage } from "@/lib/image";

export default function ProductGallery({ images }: { images: { url: string; alt: string }[] }) {
  const n = images.length;
  const [i, setI] = useState(0);
  const startX = useRef<number | null>(null);
  const go = (to: number) => setI(((to % n) + n) % n);
  const cur = images[i] ?? images[0];

  const arrow =
    "absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-ink shadow-lg ring-1 ring-ink/10 transition hover:bg-primary hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100";

  return (
    <div onKeyDown={(e) => { if (e.key === "ArrowLeft") go(i - 1); if (e.key === "ArrowRight") go(i + 1); }}>
      <div
        className="group relative aspect-square overflow-hidden rounded-3xl border border-line bg-surface"
        style={{ touchAction: "pan-y" }}
        onPointerDown={(e) => { startX.current = e.clientX; }}
        onPointerUp={(e) => {
          if (startX.current === null || n < 2) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
        }}
        onPointerCancel={() => { startX.current = null; }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={cur.url} src={optimizeImage(cur.url, 1000)} srcSet={imageSrcSet(cur.url, [500, 800, 1000])} sizes="(min-width: 1024px) 50vw, 100vw" width={1000} height={1000} fetchPriority={i === 0 ? "high" : "auto"} decoding="async" alt={cur.alt} draggable={false} className="h-full w-full select-none object-cover transition duration-700 group-hover:scale-105" />

        {n > 1 && (
          <>
            <button type="button" onClick={() => go(i - 1)} aria-label="Previous image" className={`${arrow} left-3`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <button type="button" onClick={() => go(i + 1)} aria-label="Next image" className={`${arrow} right-3`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
            <span className="absolute bottom-3 left-3 rounded-full bg-ink/75 px-3 py-1 text-xs font-medium text-white backdrop-blur" aria-live="polite">
              {i + 1} / {n}
            </span>
          </>
        )}
      </div>

      {n > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto p-1" aria-label="Product images">
          {images.map((im, idx) => (
            <li key={im.url + idx}>
              <button
                type="button"
                onClick={() => setI(idx)}
                aria-label={`Show image ${idx + 1}`}
                aria-current={idx === i}
                className={`h-16 w-16 overflow-hidden rounded-lg transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${idx === i ? "ring-2 ring-primary ring-offset-2" : "opacity-60 hover:opacity-100"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={optimizeImage(im.url, 160)} alt="" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}