// Pure parsers for the plain-text fields the admin fills in. Kept free of React/Prisma so they are unit-tested.

const lines = (t?: string | null) => (t ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

export const parseList = (t?: string | null): string[] => lines(t).map((l) => l.replace(/^[-•*]\s+/, ""));

/** Numbered steps; "1. Do x" and "Do x" both become "Do x". */
export const parseSteps = (t?: string | null): string[] => lines(t).map((l) => l.replace(/^\d+[.)]\s*/, "")).filter(Boolean);

export type Labelled = { label: string; text: string };
/** "Label: text" lines. A line without a colon becomes { label: "", text }. */
export function parseLabelled(t?: string | null): Labelled[] {
  return lines(t).map((l) => {
    const i = l.indexOf(":");
    return i > 0 && i < 60 ? { label: l.slice(0, i).trim(), text: l.slice(i + 1).trim() } : { label: "", text: l };
  }).filter((x) => x.text);
}

export type Faq = { q: string; a: string };
/** "Question | Answer" per line. */
export function parseFaqs(t?: string | null): Faq[] {
  return lines(t).flatMap((l) => {
    const i = l.indexOf("|");
    if (i < 1) return [];
    const q = l.slice(0, i).trim(), a = l.slice(i + 1).trim();
    return q && a ? [{ q, a }] : [];
  });
}

/** "Label: value" specification rows. */
export const parseSpecs = (t?: string | null): [string, string][] =>
  lines(t).map((l) => l.split(/:(.+)/)).filter((x) => x[0]?.trim() && x[1]?.trim()).map((x) => [x[0].trim(), x[1].trim()]);

const YT = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#].*)?$/;
export type Video = { kind: "youtube"; id: string } | { kind: "file"; url: string };
/** Only YouTube links and https .mp4/.webm files are accepted; anything else returns null. */
export function parseVideo(url?: string | null): Video | null {
  const u = (url ?? "").trim();
  if (!u) return null;
  const y = YT.exec(u);
  if (y) return { kind: "youtube", id: y[1] };
  try {
    const p = new URL(u);
    if (p.protocol === "https:" && !p.username && /\.(mp4|webm)$/i.test(p.pathname)) return { kind: "file", url: u };
  } catch {}
  return null;
}

/** Which learning-content fields are filled: used for the admin "content completeness" badge. */
export function contentCompleteness(p: {
  ageMinMonths: number | null; ageMaxMonths: number | null; skills: string[]; benefits: string | null; howToPlay: string | null;
  playIdeas: string | null; inTheBox: string | null; safetyInfo: string | null; faqs: string | null; seoDescription: string | null;
}) {
  const checks: [string, boolean][] = [
    ["Age range", p.ageMinMonths != null || p.ageMaxMonths != null],
    ["Skills", p.skills.length > 0],
    ["Benefits", parseLabelled(p.benefits).length > 0],
    ["How to play", parseSteps(p.howToPlay).length > 0],
    ["Play ideas", parseLabelled(p.playIdeas).length > 0],
    ["In the box", parseList(p.inTheBox).length > 0],
    ["Safety", !!p.safetyInfo?.trim()],
    ["FAQs", parseFaqs(p.faqs).length > 0],
    ["SEO description", !!p.seoDescription?.trim()],
  ];
  return { done: checks.filter((c) => c[1]).length, total: checks.length, missing: checks.filter((c) => !c[1]).map((c) => c[0]) };
}
