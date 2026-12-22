"use client";
import { useEffect, useRef, useState } from "react";
import { imageSrcSet, optimizeImage } from "@/lib/image";
import { PHOTO_KINDS, photoKind } from "@/lib/photoKinds";
import type { Video } from "@/lib/productContent";
import { PlayIcon } from "./Icons";
import ProductVideo from "./ProductVideo";

/**
 * Product photos, plus the video as the last slide. The browser's own scrolling does the swiping, so it feels native on phones and
 * needs very little JavaScript. Photos tagged in the admin (In use, Close-up, Size guide, In the box) show that label.
 */
export default function ProductGallery({ images, video, title }: { images: { url: string; alt: string }[]; video?: Video | null; title: string }) {
  const n = images.length + (video ? 1 : 0);
  const [i, setI] = useState(0);
  const rail = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = rail.current;
    if (!el || n < 2) return;
    let frame = 0;
    const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => setI(Math.round(el.scrollLeft / el.clientWidth))); };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => { el.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, [n]);

  const go = (to: number) => {
    const el = rail.current;
    if (el) el.scrollTo({ left: Math.max(0, Math.min(n - 1, to)) * el.clientWidth });
  };
  const arrow = "absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-surface text-ink shadow-lift transition hover:bg-primary hover:text-on-primary disabled:pointer-events-none disabled:opacity-0 md:grid";

  return (
    <div role="group" aria-roledescription="carousel" aria-label={`Photos of ${title}`}>
      <div className="relative">
        <ul ref={rail} tabIndex={n > 1 ? 0 : undefined} aria-label="Swipe or use the arrow keys to see more photos"
          onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); } }}
          className="no-scrollbar flex aspect-square snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-3xl bg-surface motion-safe:scroll-smooth">
          {images.map((im, idx) => {
            const kind = photoKind(im.alt);
            return (
              <li key={im.url + idx} className="relative h-full w-full shrink-0 snap-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={optimizeImage(im.url, 828)} srcSet={imageSrcSet(im.url, [384, 640, 828, 1200])} sizes="(min-width: 1024px) 50vw, 100vw" width={1000} height={1000}
                  loading={idx === 0 ? "eager" : "lazy"} fetchPriority={idx === 0 ? "high" : "auto"} decoding="async" alt={im.alt} draggable={false} className="h-full w-full object-cover" />
                {kind && <span className="absolute bottom-4 left-4 rounded-full bg-surface/95 px-3 py-1.5 text-xs font-semibold text-ink">{PHOTO_KINDS[kind].label}</span>}
              </li>
            );
          })}
          {video && <li className="grid h-full w-full shrink-0 snap-center place-items-center bg-ink"><div className="w-full"><ProductVideo video={video} title={title} poster={images[0]?.url ?? ""} /></div></li>}
        </ul>
        {n > 1 && (
          <>
            <button type="button" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous photo" className={`${arrow} left-3`}><span aria-hidden="true" className="text-xl leading-none">‹</span></button>
            <button type="button" onClick={() => go(i + 1)} disabled={i === n - 1} aria-label="Next photo" className={`${arrow} right-3`}><span aria-hidden="true" className="text-xl leading-none">›</span></button>
            <span className="absolute bottom-4 right-4 rounded-full bg-ink/75 px-3 py-1.5 text-xs font-medium text-white" aria-live="polite">{i + 1} / {n}</span>
          </>
        )}
      </div>

      {n > 1 && (
        <ul className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto p-1" aria-label="Choose a photo">
          {images.map((im, idx) => (
            <li key={im.url + idx} className="shrink-0">
              <button type="button" onClick={() => go(idx)} aria-label={`Show photo ${idx + 1}`} aria-current={idx === i} className={`block h-16 w-16 overflow-hidden rounded-xl bg-surface transition ${idx === i ? "ring-2 ring-primary ring-offset-2" : "opacity-70 hover:opacity-100"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={optimizeImage(im.url, 128)} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
          {video && <li className="shrink-0"><button type="button" onClick={() => go(n - 1)} aria-label="Show the video" aria-current={i === n - 1} className={`grid h-16 w-16 place-items-center rounded-xl bg-ink text-white transition ${i === n - 1 ? "ring-2 ring-primary ring-offset-2" : "opacity-80 hover:opacity-100"}`}><PlayIcon className="h-6 w-6" /></button></li>}
        </ul>
      )}
    </div>
  );
}
