/**
 * Illustration of wooden toys, drawn for this shop in its own colours. It stands in for the homepage photo until public/banners/hero.jpg
 * exists. Inline SVG: no download, sharp at every size.
 */
const c = (token: string) => `rgb(var(--color-${token}))`;
const WOOD = "#E3B983", WOOD_SIDE = "#CE9C62", GRAIN = "#C68F54";

export default function ToyArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice" className={className} role="img" aria-label="Illustration of wooden toys: a rainbow, building blocks, stacking rings and a little car">
      <rect width="1200" height="900" fill={c("lilac")} />
      <circle cx="905" cy="250" r="150" fill={c("butter")} />
      <path d="M0 690h1200v210H0z" fill={c("surface-alt")} />
      <path d="M0 690h1200" stroke={c("line-strong")} strokeWidth="4" />
      <ellipse cx="600" cy="780" rx="540" ry="60" fill={c("blush")} />

      {/* Kept clear of the edges, because narrow frames crop the sides */}
      <g transform="translate(150 118) scale(.77)">
      {/* Rainbow arches */}
      {([[250, "primary"], [204, "sun"], [158, "mint"], [112, "sky"], [66, "blush"]] as const).map(([r, t]) => (
        <path key={t} d={`M${430 - r} 770a${r} ${r} 0 0 1 ${2 * r} 0h-44a${r - 44} ${r - 44} 0 0 0 ${-2 * (r - 44)} 0z`} fill={t === "mint" ? "#8FA873" : t === "sky" ? "#7FA0B0" : t === "blush" ? WOOD : c(t)} />
      ))}

      {/* Block tower */}
      <g>
        <rect x="720" y="650" width="130" height="120" rx="12" fill={WOOD} /><path d="M738 690c30-14 62 14 94 0M738 728c30-14 62 14 94 0" stroke={GRAIN} strokeWidth="4" fill="none" strokeLinecap="round" />
        <rect x="858" y="650" width="130" height="120" rx="12" fill="#8FA873" /><circle cx="923" cy="710" r="32" fill={c("canvas")} />
        <rect x="786" y="530" width="136" height="112" rx="12" fill={c("sun")} /><path d="M828 612l26-52 26 52z" fill={c("canvas")} />
        <path d="M778 522l76-92 76 92z" fill={c("primary")} strokeLinejoin="round" stroke={c("primary")} strokeWidth="14" />
      </g>

      {/* Stacking rings */}
      <g>
        <rect x="1066" y="488" width="16" height="250" rx="8" fill={WOOD_SIDE} /><circle cx="1074" cy="484" r="26" fill={c("primary")} />
        {([[1018, 112, 532, WOOD], [1004, 140, 578, "#7FA0B0"], [990, 168, 624, c("sun")], [976, 196, 670, "#C99BC4"]] as const).map(([x, w, y, f]) => <rect key={y} x={x} y={y} width={w} height="42" rx="21" fill={f} />)}
        <rect x="966" y="718" width="216" height="52" rx="26" fill={WOOD} />
      </g>

      {/* Little car */}
      <g transform="translate(30 40)">
        <path d="M66 690l30-62q8-16 26-16h54q17 0 26 15l34 63z" fill="#7FA0B0" />
        <path d="M100 684l20-44q4-8 12-8h12v52zM160 684v-52h12q8 0 13 8l24 44z" fill={c("canvas")} />
        <rect x="22" y="680" width="260" height="72" rx="30" fill="#7FA0B0" />
        {[86, 220].map((x) => <g key={x}><circle cx={x} cy="752" r="34" fill={c("primary")} /><circle cx={x} cy="752" r="12" fill={WOOD} /></g>)}
      </g>
      <circle cx="650" cy="790" r="36" fill="#C99BC4" />
      </g>
    </svg>
  );
}
