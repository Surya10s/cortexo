"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { optimizeImage } from "@/lib/image";

export type HeroSlide = {
  id: string;
  eyebrow: string;
  title: string;
  text?: string;
  price?: string;
  image?: string | null;
  imageAlt?: string;
  cta: { label: string; href: string };
  cta2?: { label: string; href: string };
};

const INTERVAL = 6000; // ms per slide
const display = "font-heading";
const pill = "rounded-full border px-7 py-3.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:ring-offset-black";

export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const n = slides.length;
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false); // hover / keyboard focus
  const [userPaused, setUserPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const startX = useRef<number | null>(null);

  const go = useCallback((to: number) => setI(((to % n) + n) % n), [n]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    const on = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  const canPlay = n > 1 && !reduced;
  const playing = canPlay && !held && !userPaused && tabVisible;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative overflow-hidden rounded-3xl border border-line bg-black-soft text-ink"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setHeld(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHeld(false); }}
      onKeyDown={(e) => { if (e.key === "ArrowLeft") go(i - 1); if (e.key === "ArrowRight") go(i + 1); }}
    >
      <style>{`
        .hc-grid { background-image: linear-gradient(rgb(6 95 70 / .05) 1px, transparent 1px), linear-gradient(90deg, rgb(6 95 70 / .05) 1px, transparent 1px); background-size: 56px 56px; -webkit-mask-image: radial-gradient(ellipse at 25% 40%, #000 15%, transparent 75%); mask-image: radial-gradient(ellipse at 25% 40%, #000 15%, transparent 75%); }
        @keyframes hc-fill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .hc-fill { transform-origin: left; animation-name: hc-fill; animation-timing-function: linear; animation-fill-mode: forwards; }
      `}</style>
      <div className="hc-grid pointer-events-none absolute inset-0" aria-hidden="true" />

      <div
        className="relative grid"
        style={{ touchAction: "pan-y" }}
        aria-live={playing ? "off" : "polite"}
        onPointerDown={(e) => { startX.current = e.clientX; }}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
        }}
        onPointerCancel={() => { startX.current = null; }}
      >
        {slides.map((s, idx) => {
          const active = idx === i;
          return (
            <div
              key={s.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${idx + 1} of ${n}`}
              aria-hidden={!active}
              inert={!active}
              className={`col-start-1 row-start-1 grid items-center gap-6 px-6 pb-20 pt-8 transition-opacity duration-700 sm:px-10 md:grid-cols-2 md:gap-10 md:pb-24 md:pt-12 lg:px-14 ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}
            >
              <div className={`${s.image ? "" : "md:col-span-2"} transition duration-700 ${active ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
                <p className="inline-flex rounded-full bg-surface px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-black">{s.eyebrow}</p>
                {(() => { const H = idx === 0 ? "h1" : "h2"; return <H className={`${display} mt-5 text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-5xl`}>{s.title}</H>; })()}
                {s.text && <p className="mt-4 max-w-md text-sm leading-7 text-ink-soft sm:text-base">{s.text}</p>}
                {s.price && <p className="mt-4 text-lg font-semibold">{s.price}</p>}
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href={s.cta.href} className={`${pill} border-black bg-black text-white hover:bg-black-dark hover:border-black-dark`}>{s.cta.label}</Link>
                  {s.cta2 && <Link href={s.cta2.href} className={`${pill} border-line-strong bg-surface text-ink hover:border-black hover:text-black`}>{s.cta2.label}</Link>}
                </div>
              </div>

              {s.image && (
                <div className={`order-first mx-auto w-full max-w-[240px] transition duration-1000 md:order-last md:max-w-sm md:justify-self-end ${active ? "scale-100 opacity-100" : "scale-95 opacity-0"}`}>
                  <div className="aspect-square overflow-hidden rounded-2xl bg-surface shadow-soft">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={optimizeImage(s.image, 800)} alt={s.imageAlt ?? ""} className="h-full w-full object-cover" width={800} height={800} loading={idx === 0 ? "eager" : "lazy"} fetchPriority={idx === 0 ? "high" : "auto"} decoding="async" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {n > 1 && (
        <div className="absolute inset-x-5 bottom-5 z-10 flex items-center justify-between sm:inset-x-10 lg:inset-x-14">
          <div className="flex items-center">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => go(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                aria-current={idx === i}
                className="flex h-8 w-9 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-black sm:w-12"
              >
                <span className="relative block h-[3px] w-full overflow-hidden rounded bg-ink/15">
                  {idx === i && (canPlay ? (
                    <span
                      key={i}
                      className="hc-fill absolute inset-0 bg-black"
                      style={{ animationDuration: `${INTERVAL}ms`, animationPlayState: playing ? "running" : "paused" }}
                      onAnimationEnd={() => go(i + 1)}
                    />
                  ) : <span className="absolute inset-0 bg-black" />)}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {canPlay && (
              <button type="button" onClick={() => setUserPaused((p) => !p)} aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface text-ink transition hover:border-black hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  {userPaused ? <path d="M7 4l13 8-13 8z" /> : <><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></>}
                </svg>
              </button>
            )}
            {[-1, 1].map((d) => (
              <button key={d} type="button" onClick={() => go(i + d)} aria-label={d < 0 ? "Previous slide" : "Next slide"}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface text-ink transition hover:border-black hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
                </svg>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}