"use client";
import { useState } from "react";
import { FREE_SHIPPING_ABOVE_PAISE, formatINR } from "@/lib/constants";

const MESSAGES = [
  `Free shipping on orders above ${formatINR(FREE_SHIPPING_ABOVE_PAISE)}`,
  "Secure payments with UPI, cards & netbanking",
  "Verified reviews from real buyers",
  "Track your order anytime",
];

export default function AnnouncementBar() {
  const [paused, setPaused] = useState(false);

  return (
    <div className={`ann${paused ? " is-paused" : ""}`} role="region" aria-label="Announcements">
      <style>{`
  
.ann {
  position: relative;
  display: flex;
  align-items: center;
  height: 37px;
  min-height: 37px;
  box-sizing: border-box;
  background: rgb(var(--color-surface));
  color: rgb(var(--color-ink));
  overflow: hidden;
  border-bottom: 1px solid rgb(var(--color-ink) / .12);
  font-family: var(--font-body), system-ui, sans-serif;
  contain: layout;
}

.ann-track {
  display: flex;
  width: max-content;
  height: 100%;
  align-items: center;
  animation: ann-scroll 32s linear infinite;
  will-change: transform;
  backface-visibility: hidden;
}

.ann.is-paused .ann-track,
.ann:hover .ann-track {
  animation-play-state: paused;
}

.ann-row {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  height: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ann-row li {
  display: flex;
  align-items: center;
  white-space: nowrap;
  box-sizing: border-box;
  height: 100%;
  padding: 10px 0 9px 28px;
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: rgb(var(--color-ink) / .85);
}

.ann-row li::after {
  content: "";
  flex-shrink: 0;
  width: 4px;
  height: 4px;
  margin-left: 28px;
  border-radius: 50%;
  background: rgb(var(--color-ink) / .4);
}

@keyframes ann-scroll {
  to {
    transform: translate3d(-25%, 0, 0);
  }
}

.ann-btn {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgb(var(--color-ink));
  background: linear-gradient(to right, transparent, rgb(var(--color-surface)) 40%);
  border: 0;
  cursor: pointer;
  z-index: 2;
}

.ann-btn:focus-visible {
  outline: 2px solid rgb(var(--color-primary));
  outline-offset: -2px;
}

@media (prefers-reduced-motion: reduce) {
  .ann-track {
    animation: none;
  }

  .ann {
    overflow-x: auto;
  }
}

`}</style>

      <div className="ann-track">
        {[0, 1, 2, 3].map((n) => (
          <ul key={n} className="ann-row" aria-hidden={n > 0 || undefined}>
            {MESSAGES.map((m) => <li key={m}>{m}</li>)}
          </ul>
        ))}
      </div>

      <button type="button" className="ann-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Resume scrolling announcements" : "Pause scrolling announcements"}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M7 4l13 8-13 8z" /> : <><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></>}
        </svg>
      </button>
    </div>
  );
}