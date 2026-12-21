"use client";
import { useState } from "react";
import { PlayIcon } from "./Icons";
import type { Video } from "@/lib/productContent";

/** YouTube is loaded only after a click (privacy-enhanced domain, no third-party JS during page load = better LCP/INP). */
export default function ProductVideo({ video, title, poster }: { video: Video; title: string; poster: string }) {
  const [on, setOn] = useState(false);
  if (video.kind === "file") {
    return <video controls preload="none" playsInline poster={poster} className="aspect-video w-full rounded-3xl bg-ink" aria-label={`${title} video`}><source src={video.url} /></video>;
  }
  if (on) {
    return (
      <iframe title={`${title} video`} className="aspect-video w-full rounded-3xl bg-ink" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
        src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`} />
    );
  }
  return (
    <button type="button" onClick={() => setOn(true)} aria-label={`Play video: ${title}`} className="group relative block aspect-video w-full overflow-hidden rounded-3xl bg-ink">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-90 transition group-hover:opacity-100" />
      <span className="absolute inset-0 grid place-items-center"><span className="grid h-16 w-16 place-items-center rounded-full bg-primary text-white shadow-lift transition group-hover:scale-110"><PlayIcon className="ml-1 h-7 w-7" /></span></span>
    </button>
  );
}
