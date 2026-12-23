import { AGE_GROUPS, type AgeGroup } from "./taxonomy";

/** Date maths for the birthday finder. Pure (no clock, no storage), so it can be tested. Months are 1-12. */
export type Birthday = { y: number; m: number; d: number };

/** The shop covers children up to and including 12. */
export const OLDEST_MONTHS = 13 * 12;

export const daysInMonth = (y: number, m: number) => new Date(y, m, 0).getDate();

export function isRealDate({ y, m, d }: Birthday): boolean {
  return [y, m, d].every(Number.isInteger) && y >= 1900 && m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
}

/** Completed months of age. Negative when the date is still ahead (a baby on the way). */
export function ageInMonths(b: Birthday, today: Date): number {
  const months = (today.getFullYear() - b.y) * 12 + (today.getMonth() + 1 - b.m);
  // A child born on the 31st completes the month on the last day of a shorter one.
  const day = Math.min(b.d, daysInMonth(today.getFullYear(), today.getMonth() + 1));
  return today.getDate() < day ? months - 1 : months;
}

/** "5 months", "1 year", "3 years 2 months". */
export function ageText(months: number): string {
  const n = (v: number, unit: string) => `${v} ${unit}${v === 1 ? "" : "s"}`;
  if (months < 1) return "less than a month";
  const y = Math.floor(months / 12), m = months % 12;
  return [y > 0 && n(y, "year"), m > 0 && n(m, "month")].filter(Boolean).join(" ");
}

/** The age band a child is in now. Babies on the way start at the first band, older children stay on the last. */
export function groupForMonths(months: number): AgeGroup {
  const at = Math.max(0, months);
  return AGE_GROUPS.find((g) => at >= g.minMonths && (g.maxMonths === null || at < g.maxMonths)) ?? AGE_GROUPS[AGE_GROUPS.length - 1];
}

/** Is the toy meant for this exact age? Stricter than the age band: a 2-year-old is never shown a "3 years +" toy. */
export const suitsMonths = (min: number | null, max: number | null, months: number) =>
  (min !== null || max !== null) && months >= (min ?? 0) && (max === null || months <= max);

/** Days to the next birthday and the age they turn. 0 = today. */
export function nextBirthday(b: Birthday, today: Date): { days: number; turning: number } {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const inYear = (y: number) => new Date(y, b.m - 1, Math.min(b.d, daysInMonth(y, b.m)));
  const next = inYear(start.getFullYear()) < start ? inYear(start.getFullYear() + 1) : inYear(start.getFullYear());
  return { days: Math.round((next.getTime() - start.getTime()) / 864e5), turning: next.getFullYear() - b.y };
}

/** The birthday stays in this browser only: it is never put in a link, sent to the server or given to analytics. */
const KEY = "ll-child-birthday";

export function readBirthday(): Birthday | null {
  try {
    const b = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as Birthday | null;
    return b && isRealDate(b) ? { y: b.y, m: b.m, d: b.d } : null;
  } catch {
    return null;
  }
}

export function saveBirthday(b: Birthday | null) {
  try {
    if (b) window.localStorage.setItem(KEY, JSON.stringify(b));
    else window.localStorage.removeItem(KEY);
  } catch {
    // Private browsing: the finder still works, it just is not remembered.
  }
}
