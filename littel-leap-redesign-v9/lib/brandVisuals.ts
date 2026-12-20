import type { LucideIcon } from "lucide-react";
import { Brain, Calculator, FlaskConical, Hand, HeartHandshake, MessageCircle, Palette, Puzzle, Shapes } from "lucide-react";

/**
 * How each age band and skill looks across the site (header, homepage, hub pages), so they stay consistent.
 * Every age gets one shape-sorter shape and one brand colour; colours always carry dark text (or cream on blue).
 */
export type AgeLook = {
  blurb: string; // one line for cards
  tile: string; // card background
  shape: string; // shape colour
  shapeClass: string; // shape form (see .shape-* in globals.css)
  text: string; // text colour on the card
  sub: string; // secondary text colour on the card
};

export const AGE_LOOK: Record<string, AgeLook> = {
  "0-2-years": { blurb: "Grasp, shake, stack and discover cause and effect.", tile: "bg-blush", shape: "bg-accent", shapeClass: "shape-circle", text: "text-ink", sub: "text-ink-soft" },
  "2-4-years": { blurb: "Sort, match and pretend while words and hands get busy.", tile: "bg-butter", shape: "bg-sun", shapeClass: "shape-arch", text: "text-ink", sub: "text-ink-soft" },
  "4-6-years": { blurb: "Puzzles, counting and building bigger ideas.", tile: "bg-mint", shape: "bg-secondary", shapeClass: "shape-quarter", text: "text-ink", sub: "text-ink-soft" },
  "6-8-years": { blurb: "Logic, maths games and first real experiments.", tile: "bg-sky", shape: "bg-primary", shapeClass: "shape-square", text: "text-ink", sub: "text-ink-soft" },
  "8-plus-years": { blurb: "Strategy, construction and STEM challenges.", tile: "bg-primary", shape: "bg-sun", shapeClass: "shape-leaf", text: "text-on-primary", sub: "text-on-primary/80" },
};

export const ageLook = (slug: string): AgeLook => AGE_LOOK[slug] ?? AGE_LOOK["4-6-years"];

export type SkillLook = { Icon: LucideIcon; tile: string; icon: string };

export const SKILL_LOOK: Record<string, SkillLook> = {
  "problem-solving": { Icon: Puzzle, tile: "bg-sky", icon: "text-primary" },
  "logical-thinking": { Icon: Shapes, tile: "bg-butter", icon: "text-ink" },
  "fine-motor": { Icon: Hand, tile: "bg-blush", icon: "text-danger" },
  creativity: { Icon: Palette, tile: "bg-mint", icon: "text-success" },
  "memory-focus": { Icon: Brain, tile: "bg-sky", icon: "text-primary" },
  "language-literacy": { Icon: MessageCircle, tile: "bg-butter", icon: "text-ink" },
  numeracy: { Icon: Calculator, tile: "bg-blush", icon: "text-danger" },
  stem: { Icon: FlaskConical, tile: "bg-mint", icon: "text-success" },
  "social-emotional": { Icon: HeartHandshake, tile: "bg-sky", icon: "text-primary" },
};

export const skillLook = (slug: string): SkillLook => SKILL_LOOK[slug] ?? SKILL_LOOK["problem-solving"];
