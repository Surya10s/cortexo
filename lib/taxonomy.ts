// Fixed, code-defined taxonomy: age bands and developmental skills.
// Products store months + skill slugs; these definitions give every hub page its own original copy and URL.
// Copy is deliberately modest: toys SUPPORT skills through play, they do not "guarantee" development.

export type AgeGroup = {
  slug: string; label: string; short: string; minMonths: number; maxMonths: number | null; emoji: string; tone: Tone;
  headline: string; intro: string; lookFor: string[];
};
export type Tone = "mint" | "sky" | "butter" | "blush" | "lilac";

export const AGE_GROUPS: AgeGroup[] = [
  {
    slug: "0-2-years", label: "0–2 years", short: "0–2", minMonths: 0, maxMonths: 24, emoji: "🍼", tone: "blush",
    headline: "Educational toys for babies and toddlers (0–2 years)",
    intro: "In the first two years children learn through their senses: they grasp, mouth, shake, stack and drop. The best toys at this age are simple, sturdy and safe to explore, with one clear thing to do. Think soft textures, chunky shapes, first puzzles and cause-and-effect play that rewards curiosity.",
    lookFor: ["Large pieces that cannot fit in a small child's mouth", "Smooth edges and non-toxic finishes", "Easy to grip, wash and wipe clean", "One simple action per toy, such as push, pull, pat or stack"],
  },
  {
    slug: "2-4-years", label: "2–4 years", short: "2–4", minMonths: 24, maxMonths: 48, emoji: "🧸", tone: "butter",
    headline: "Learning toys for 2 to 4 year olds",
    intro: "Toddlers and preschoolers are busy imitating, sorting, building and pretending. Toys that match this stage invite them to name colours, match shapes, count out loud and act out everyday stories. Simple puzzles, stacking sets and chunky building toys give small hands plenty of practice.",
    lookFor: ["Puzzles with only a few large pieces", "Open-ended sets that can be played with in many ways", "Pretend-play props that mirror daily life", "Toys a child can start without help"],
  },
  {
    slug: "4-6-years", label: "4–6 years", short: "4–6", minMonths: 48, maxMonths: 72, emoji: "🧩", tone: "sky",
    headline: "Brain-building toys for 4 to 6 year olds",
    intro: "Between four and six, children start following rules, planning ahead and sticking with a challenge. Board games, pattern puzzles, early construction kits and number and letter games all fit well. Look for toys with a gentle difficulty curve, so a child can win early and then stretch.",
    lookFor: ["Games with simple rules and short rounds", "Puzzles that get harder in steps", "Building sets with clear pictures to copy", "Materials for drawing, making and storytelling"],
  },
  {
    slug: "6-8-years", label: "6–8 years", short: "6–8", minMonths: 72, maxMonths: 96, emoji: "🔬", tone: "mint",
    headline: "STEM and strategy toys for 6 to 8 year olds",
    intro: "Early school-age children enjoy figuring out how things work. Construction kits, simple science experiments, logic games and coding-style puzzles let them test ideas and learn from what did not work. Strategy and memory games also make good family-time activities.",
    lookFor: ["Kits with a clear goal and room to experiment", "Logic and strategy games for two or more players", "Instructions a child can read mostly on their own", "Parts that can be rebuilt in different ways"],
  },
  {
    slug: "8-plus-years", label: "8–12 years", short: "8–12", minMonths: 96, maxMonths: null, emoji: "🚀", tone: "lilac",
    headline: "Challenging educational toys for 8 to 12 year olds",
    intro: "Older children want real challenges: multi-step builds, deeper strategy, electronics and science kits, and puzzles that take more than one sitting. The right toy respects their ability and gives them something to be proud of when it is finished.",
    lookFor: ["Multi-step projects with a satisfying finished result", "Strategy games with depth and replay value", "Kits that explain the science behind what they build", "Quality parts that survive repeated use"],
  },
];

export type Skill = { slug: string; label: string; emoji: string; tone: Tone; headline: string; intro: string; lookFor: string[] };

export const SKILLS: Skill[] = [
  { slug: "problem-solving", label: "Problem solving", emoji: "🧠", tone: "sky",
    headline: "Toys that encourage problem-solving",
    intro: "Problem-solving grows when a child has a goal, a few pieces and the freedom to try, fail and try again. Puzzles, mazes, construction sets and strategy games give children a safe place to test ideas and see what works.",
    lookFor: ["More than one way to reach the goal", "Clear feedback when something fits or does not", "Difficulty that can be turned up gradually"] },
  { slug: "logical-thinking", label: "Logical thinking", emoji: "🔢", tone: "lilac",
    headline: "Toys for logical thinking and reasoning",
    intro: "Sequencing, pattern spotting and if-then thinking are the foundations of maths and early coding. Pattern blocks, sorting games, logic puzzles and simple board games let children practise them without it feeling like homework.",
    lookFor: ["Patterns and sequences to continue", "Rules a child has to follow and reason about", "Games that ask 'what happens if…?'"] },
  { slug: "fine-motor", label: "Fine motor & hand-eye coordination", emoji: "✋", tone: "butter",
    headline: "Toys for fine motor skills and hand-eye coordination",
    intro: "Pinching, threading, stacking, twisting and placing small pieces strengthens the hands and teaches the eyes and fingers to work together, which supports later drawing and writing. Lacing toys, pegboards, wooden puzzles and building blocks are classic choices.",
    lookFor: ["Pieces sized for the child's hand", "Activities such as threading, pegging and stacking", "Sturdy parts that stay put while little fingers work"] },
  { slug: "creativity", label: "Creativity & imagination", emoji: "🎨", tone: "blush",
    headline: "Toys that spark creativity and imagination",
    intro: "Open-ended toys, which do not have just one right way to play, give children room to invent stories, designs and worlds of their own. Blocks, art sets, role-play props and loose parts are all good starting points.",
    lookFor: ["Open-ended materials without a single 'right' result", "Props for pretend play and storytelling", "Art and making supplies"] },
  { slug: "memory-focus", label: "Memory & concentration", emoji: "🎯", tone: "mint",
    headline: "Toys that build memory and concentration",
    intro: "Matching games, sequence games and puzzles ask children to hold information in mind and stay with a task. Short, enjoyable rounds work best, and playing together makes the practice feel like fun rather than effort.",
    lookFor: ["Short rounds that finish quickly", "Matching and recall games", "Puzzles a child can complete in one sitting"] },
  { slug: "language-literacy", label: "Language & early literacy", emoji: "🔤", tone: "sky",
    headline: "Toys for language and early literacy",
    intro: "Letter puzzles, picture cards, story sets and word games give children reasons to talk, name, listen and read along. Toys you can play with a grown-up are especially good, because conversation is where vocabulary grows.",
    lookFor: ["Picture and letter cards", "Story-building props", "Games that get the child talking"] },
  { slug: "numeracy", label: "Numbers & early maths", emoji: "➕", tone: "butter",
    headline: "Toys for numbers and early maths",
    intro: "Counting, sorting, comparing and measuring come alive with hands-on materials. Counting beads, balance scales, number puzzles and shape sorters help children see what numbers mean before they meet them on paper.",
    lookFor: ["Objects to count, group and compare", "Number lines and shape sets", "Games that use counting naturally"] },
  { slug: "stem", label: "STEM & science", emoji: "🔬", tone: "mint",
    headline: "STEM toys for curious kids",
    intro: "STEM toys invite children to build, experiment and ask why. Simple machines, magnets, circuits, construction kits and nature-science sets turn curiosity into hands-on investigation.",
    lookFor: ["A real experiment or build, not just a model", "Room to change something and see what happens", "Age-appropriate safety guidance for any small parts or batteries"] },
  { slug: "social-emotional", label: "Social & emotional skills", emoji: "💛", tone: "blush",
    headline: "Toys that support social and emotional skills",
    intro: "Turn-taking games, cooperative play and feelings-themed toys give children practice in waiting, sharing and handling wins and losses. They also give families an easy reason to sit down and play together.",
    lookFor: ["Games for two or more players", "Cooperative play where everyone wins together", "Role-play sets for talking about feelings"] },
];

/** Finishes "Great for children who enjoy ..." on toy pages. */
export const ENJOYS: Record<string, string> = {
  "problem-solving": "working things out", "logical-thinking": "patterns and sorting", "fine-motor": "busy, hands-on play",
  creativity: "making things up as they go", "memory-focus": "matching and remembering", "language-literacy": "words and stories",
  numeracy: "counting and numbers", stem: "building and finding out how things work", "social-emotional": "playing with others",
};

export const ageGroupBySlug = (slug?: string | null) => AGE_GROUPS.find((a) => a.slug === slug);
export const skillBySlug = (slug?: string | null) => SKILLS.find((s) => s.slug === slug);
export const isSkillSlug = (v: string) => SKILLS.some((s) => s.slug === v);

/** "2–4 years", "6–18 months", "18 months+", "Up to 3 years", or null when no age is set. */
export function ageLabel(min?: number | null, max?: number | null): string | null {
  if (min == null && max == null) return null;
  const part = (m: number) => (m < 24 && m % 12 !== 0 ? { n: String(m), unit: "months" } : { n: String(Math.round((m / 12) * 10) / 10), unit: "years" });
  if (min != null && max != null) {
    const a = part(min), b = part(max);
    if (min === max) return `${a.n} ${a.unit}`;
    return a.unit === b.unit ? `${a.n}–${b.n} ${b.unit}` : `${a.n} ${a.unit}–${b.n} ${b.unit}`;
  }
  if (min != null) { const a = part(min); return `${a.n} ${a.unit}+`; }
  const b = part(max!);
  return `Up to ${b.n} ${b.unit}`;
}

/** Does a product's [min,max] month range overlap an age group? Products with no age never match. */
export function matchesAgeGroup(min: number | null, max: number | null, g: AgeGroup): boolean {
  if (min == null && max == null) return false;
  const lo = min ?? 0;
  const hi = max ?? Infinity;
  const gHi = g.maxMonths ?? Infinity;
  return lo < gHi && hi > g.minMonths; // a 2–4 toy ends where 4–6 begins, so it is not a 4–6 toy
}

/** Prisma `where` fragment equivalent of matchesAgeGroup. */
export function ageGroupWhere(g: AgeGroup) {
  const and: Record<string, unknown>[] = [];
  if (g.maxMonths !== null) and.push({ ageMinMonths: { lt: g.maxMonths } });
  and.push({ OR: [{ ageMaxMonths: null }, { ageMaxMonths: { gt: g.minMonths } }] });
  and.push({ OR: [{ ageMinMonths: { not: null } }, { ageMaxMonths: { not: null } }] });
  return { AND: and };
}

/** Exactly what ageGroupWhere() selects in SQL (a NULL min never satisfies `ageMinMonths < x`), so counts match listings. */
export function inAgeGroupSql(min: number | null, max: number | null, g: AgeGroup): boolean {
  if (min == null && max == null) return false;
  if (g.maxMonths !== null && !(min != null && min < g.maxMonths)) return false;
  return max == null || max > g.minMonths;
}

/** How much of a toy's age range lies inside a group, 0 to 1. Used to put the best matches first. */
export function ageFit(min: number | null, max: number | null, g: AgeGroup): number {
  const oldest = 13 * 12;
  const lo = min ?? 0, hi = Math.max(max ?? oldest, lo + 1);
  return Math.max(0, Math.min(hi, g.maxMonths ?? oldest) - Math.max(lo, g.minMonths)) / (hi - lo);
}
