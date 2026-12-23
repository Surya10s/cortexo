"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Cake, ChevronDown } from "lucide-react";
import { ageLook } from "@/lib/brandVisuals";
import { OLDEST_MONTHS, ageInMonths, ageText, daysInMonth, groupForMonths, isRealDate, nextBirthday, readBirthday, saveBirthday, suitsMonths, type Birthday } from "@/lib/childAge";
import { imageSrcSet, optimizeImage } from "@/lib/image";

export type FinderToy = { id: string; slug: string; name: string; image: string; min: number | null; max: number | null };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const none = { d: "", m: "", y: "" };

/**
 * "When is your child's birthday?" Works out the age and leads to the right age section.
 * The fields have no names and are not in a <form> on purpose, so marketing tags cannot pick up a child's date of birth.
 */
export default function BirthdayFinder({ toys, counts }: { toys: FinderToy[]; counts: Record<string, number> }) {
  // The clock is read after loading: this page is cached, so the server's "today" may be an older day.
  const [now, setNow] = useState<Date | null>(null);
  const [pick, setPick] = useState(none);
  const [born, setBorn] = useState<Birthday | null>(null);
  const [error, setError] = useState("");
  const firstField = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    setNow(new Date());
    const saved = readBirthday();
    if (saved) { setBorn(saved); setPick({ d: String(saved.d), m: String(saved.m), y: String(saved.y) }); }
  }, []);

  const thisYear = now?.getFullYear() ?? 0;
  const lastDay = pick.m ? daysInMonth(Number(pick.y) || 2024, Number(pick.m)) : 31;

  const change = (key: keyof typeof none, value: string) => { setPick((p) => ({ ...p, [key]: value })); setError(""); setBorn(null); };

  const find = () => {
    const b = { y: Number(pick.y), m: Number(pick.m), d: Number(pick.d) };
    if (!pick.d || !pick.m || !pick.y) return setError("Choose the day, month and year.");
    if (!isRealDate(b)) return setError(`${MONTHS[b.m - 1]} ${b.y} has ${daysInMonth(b.y, b.m)} days. Check the day.`);
    setNow(new Date());
    setBorn(b);
    saveBirthday(b);
  };
  const clear = () => { saveBirthday(null); setBorn(null); setPick(none); setError(""); firstField.current?.focus(); };

  const field = (id: "d" | "m" | "y", label: string, options: [string, string][]) => (
    <label className="block text-sm font-semibold text-ink-soft">
      {label}
      <span className="relative mt-1.5 block">
        <select ref={id === "d" ? firstField : undefined} value={pick[id]} onChange={(e) => change(id, e.target.value)} aria-invalid={!!error} aria-describedby={error ? "bday-error" : undefined}
          className="h-[52px] w-full appearance-none rounded-2xl border border-line-strong bg-surface pl-3.5 pr-8 text-base font-semibold text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:pl-4">
          <option value="">{label}</option>
          {options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" aria-hidden="true" />
      </span>
    </label>
  );

  return (
    <div id="birthday" className="scroll-mt-28 rounded-[1.75rem] bg-lilac px-5 py-7 sm:rounded-[2.25rem] sm:px-10 sm:py-10 lg:px-12">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.35fr] lg:items-end lg:gap-12">
        <div>
          <h3 className="flex items-center gap-3 font-heading text-[1.375rem] font-semibold leading-tight sm:text-[1.625rem]">
            <Cake className="h-7 w-7 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />When is their birthday?
          </h3>
          <p className="mt-2 max-w-[42ch] text-[15px] leading-6 text-ink-soft">We&rsquo;ll take you to the toys that fit their age today. The date stays on this device.</p>
        </div>
        <div role="group" aria-label="Your child's date of birth" className="grid grid-cols-[0.85fr_1.35fr_1fr] gap-2 sm:grid-cols-[0.8fr_1.3fr_0.9fr_auto] sm:items-end sm:gap-3">
          {field("d", "Day", range(1, Math.max(lastDay, Number(pick.d) || 0)).map((n) => [String(n), String(n)]))}
          {field("m", "Month", MONTHS.map((m, i) => [String(i + 1), m]))}
          {field("y", "Year", now ? range(thisYear - 13, thisYear + 1).reverse().map((n) => [String(n), String(n)]) : [])}
          <button type="button" onClick={find} className="btn btn-primary col-span-3 min-h-[52px] sm:col-span-1">Find their toys</button>
        </div>
      </div>
      {error && <p id="bday-error" role="alert" className="mt-4 text-[15px] font-semibold text-danger">{error}</p>}
      <div aria-live="polite">{born && now && <Result born={born} now={now} toys={toys} counts={counts} onClear={clear} />}</div>
    </div>
  );
}

function Result({ born, now, toys, counts, onClear }: { born: Birthday; now: Date; toys: FinderToy[]; counts: Record<string, number>; onClear: () => void }) {
  const months = ageInMonths(born, now);
  const group = groupForMonths(months);
  const count = counts[group.slug] ?? 0;
  const { days, turning } = nextBirthday(born, now);
  const picks = months < 0 ? [] : toys.filter((t) => suitsMonths(t.min, t.max, months)).slice(0, 3);

  const title = months < 0 ? "A little one is on the way." : months >= OLDEST_MONTHS ? "Growing up fast!" : days === 0 && turning > 0 ? `Happy birthday! ${turning} today.` : `Your child is ${ageText(months)} old.`;
  const text = months < 0 ? "These are the first toys they will grow into."
    : months >= OLDEST_MONTHS ? "Our toys are chosen for children up to 12. The oldest section is the closest fit."
    : days > 0 && days <= 60 && turning > 0 ? `Turning ${turning} in ${days} ${days === 1 ? "day" : "days"}. ${ageLook(group.slug).blurb}`
    : ageLook(group.slug).blurb;

  return (
    <div className="mt-7 grid gap-6 rounded-3xl bg-surface p-5 motion-safe:animate-[fade_.35s_ease-out] sm:p-7 lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-10">
      <div>
        <p className="font-heading text-2xl font-semibold leading-tight text-ink sm:text-[1.75rem]">{title}</p>
        <p className="mt-2 max-w-[42ch] text-[15px] leading-6 text-ink-soft">{text}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
          {count > 0
            ? <Link href={`/age/${group.slug}`} className="btn btn-primary">See toys for {group.label}</Link>
            : <Link href="/shop" className="btn btn-primary">See all toys</Link>}
          <button type="button" onClick={onClear} className="link-quiet min-h-[44px]">Clear date</button>
        </div>
        {count > 0 && picks.length === 0 && months >= 0 && months < OLDEST_MONTHS && (
          <p className="mt-3 max-w-[42ch] text-sm leading-6 text-muted">Nothing in stock is made for exactly this age yet. This section has toys they will grow into, so check the starting age on each one.</p>
        )}
        {count === 0 && <p className="mt-3 text-sm text-muted">We are still choosing toys for {group.label}.</p>}
      </div>
      {picks.length > 0 && (
        <ul className="grid grid-cols-3 gap-3 sm:gap-4" aria-label="Toys that suit them now">
          {picks.map((t) => (
            <li key={t.id}>
              <Link href={`/products/${t.slug}`} className="group block rounded-2xl">
                <span className="photo-tile block aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={optimizeImage(t.image, 256)} srcSet={imageSrcSet(t.image, [256, 384])} sizes="(min-width: 1024px) 200px, 28vw" alt="" width={256} height={256} className="h-full w-full object-cover" />
                </span>
                <span className="mt-2 line-clamp-2 block text-[13px] font-semibold leading-snug text-ink group-hover:underline sm:text-sm">{t.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
