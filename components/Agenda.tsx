import Link from "next/link";
import { FOUNDER_PHOTO } from "@/lib/banners";
import { business } from "@/lib/business";
import { optimizeImage } from "@/lib/image";
import { brand } from "@/theme/theme.config";

const c = (token: string) => `rgb(var(--color-${token}))`;
const art = "h-24 w-full sm:h-28";

/** Four small pictures drawn from the shop's shape-sorter shapes, in theme colours. */
const PROMISES = [
  {
    title: "Fewer, better toys", text: "A small shelf, picked with care.", tile: "bg-butter",
    picture: (
      <svg viewBox="0 0 200 110" className={art} aria-hidden="true">
        <rect x="18" y="92" width="164" height="9" rx="4.5" fill={c("primary")} />
        <path d="M34 92V62a24 24 0 0 1 48 0v30z" fill={c("surface")} /><path d="M46 92V64a12 12 0 0 1 24 0v28z" fill={c("sun")} />
        <rect x="94" y="54" width="38" height="38" rx="9" fill={c("secondary")} /><circle cx="158" cy="76" r="16" fill={c("blush")} />
        <circle cx="113" cy="38" r="16" fill={c("primary")} />
      </svg>
    ),
  },
  {
    title: "Right for their age", text: "A clear age on every single toy.", tile: "bg-blush",
    picture: (
      <svg viewBox="0 0 200 110" className={art} aria-hidden="true">
        {([[22, 40, "surface"], [64, 56, "sun"], [106, 74, "secondary"], [148, 94, "primary"]] as const).map(([x, h, t]) => (
          <path key={x} d={`M${x} 101V${101 - h + 16}a16 16 0 0 1 32 0V101z`} fill={c(t)} />
        ))}
      </svg>
    ),
  },
  {
    title: "Learning you can see", text: "Which skills it practises, and how to play.", tile: "bg-sky",
    picture: (
      <svg viewBox="0 0 200 110" className={art} aria-hidden="true">
        <rect x="26" y="56" width="148" height="45" rx="13" fill={c("surface")} />
        <circle cx="58" cy="78" r="14" fill={c("sky")} /><rect x="87" y="65" width="26" height="26" rx="5" fill={c("primary")} /><path d="M128 92V79a14 14 0 0 1 28 0v13z" fill={c("sun")} />
        <circle cx="58" cy="26" r="14" fill={c("secondary")} />
      </svg>
    ),
  },
  {
    title: "Hands on, screens off", text: "Play that runs on imagination.", tile: "bg-mint",
    picture: (
      <svg viewBox="0 0 200 110" className={art} aria-hidden="true">
        <rect x="96" y="14" width="8" height="80" rx="4" fill={c("secondary")} />
        {([[72, 32, "sun"], [62, 49, "surface"], [52, 66, "secondary"], [42, 83, "primary"]] as const).map(([x, y, t]) => (
          <rect key={y} x={x} y={y} width={2 * (100 - x)} height="15" rx="7.5" fill={c(t)} />
        ))}
        <circle cx="100" cy="17" r="9" fill={c("primary")} />
      </svg>
    ),
  },
];

/** What the shop stands for, as pictures and one-liners. The founder's story and photo appear once they are in lib/business.ts. */
export default function Agenda({ hasGuides }: { hasGuides: boolean }) {
  const { founder } = business;
  return (
    <section aria-labelledby="agenda-h" className="container-x pt-16 sm:pt-24">
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
        <div className="relative flex min-h-[26rem] flex-col overflow-hidden rounded-[1.75rem] bg-primary px-6 pb-44 pt-9 sm:rounded-[2.25rem] sm:px-10 sm:pb-52 sm:pt-12">
          <h2 id="agenda-h" className="font-heading text-[2.1rem] font-bold leading-[1.06] !text-on-primary sm:text-[2.9rem]"><span className="block">Less screen time.</span> <span className="block">More wonder time.</span></h2>
          <p className="mt-5 max-w-[44ch] text-base leading-7 text-on-primary/85 sm:text-lg sm:leading-8">
            {founder.story ?? `Children don’t need more toys, they need better ones. That is all ${brand.name} is here to do.`}
          </p>
          {founder.story && founder.name && (
            <p className="mt-5 flex items-center gap-3 font-heading text-lg font-semibold text-on-primary">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {FOUNDER_PHOTO && <img src={optimizeImage(FOUNDER_PHOTO, 128)} alt="" width={56} height={56} loading="lazy" className="h-14 w-14 rounded-full object-cover" />}
              {founder.name}, founder
            </p>
          )}
          <div className="relative z-10 mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/info#about" className="btn btn-accent focus-visible:!ring-sun focus-visible:ring-offset-primary">Read our story</Link>
            {hasGuides && <Link href="/learn" className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-on-primary underline decoration-on-primary/40 underline-offset-[6px] hover:decoration-on-primary">Guides for parents</Link>}
          </div>
          <svg viewBox="0 0 400 200" className="pointer-events-none absolute -bottom-px right-0 h-40 sm:right-8 sm:h-48" aria-hidden="true">
            {([[190, "accent"], [152, "sun"], [114, "blush"], [76, "mint"], [38, "primary"]] as const).map(([r, t]) => <path key={t} d={`M${200 - r} 200a${r} ${r} 0 0 1 ${2 * r} 0z`} fill={c(t)} />)}
          </svg>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4">
          {PROMISES.map(({ title, text, tile, picture }) => (
            <li key={title} className={`flex flex-col gap-5 sm:gap-7 rounded-[1.5rem] p-4 pt-6 sm:rounded-[2rem] sm:p-7 ${tile}`}>
              {picture}
              <div>
                <h3 className="font-heading text-lg font-semibold leading-tight sm:text-[1.375rem]">{title}</h3>
                <p className="mt-1.5 text-sm leading-5 text-ink-soft sm:text-[15px] sm:leading-6">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
