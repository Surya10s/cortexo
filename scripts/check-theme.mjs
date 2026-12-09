// Fails when someone hard-codes a color instead of using a theme token.
// Run: npm run check:theme   (wire it into CI next to typecheck/test)
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOTS = ["app", "components"];
const SKIP = new Set(["node_modules", ".next"]);
const rules = [
  [/#[0-9a-fA-F]{6}\b(?![0-9a-fA-F])/g, "hex color (use a token from theme/theme.config.ts)"],
  [/\b(?:bg|text|border|ring|divide|from|to|via|fill|stroke)-(?:stone|neutral|gray|slate|zinc)-\d{2,3}\b/g, "raw neutral palette class (use ink/muted/line/surface/canvas)"],
  [/\b(?:bg|border|ring)-black\b(?!\/)/g, "bg/border/ring-black (use primary or ink)"],
  [/var\(--font-(?:syne|dm)\)/g, "old font variable (use font-heading / font-body)"],
];
const walk = (d) => readdirSync(d).flatMap((n) => {
  if (SKIP.has(n)) return [];
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : /\.(tsx?|css)$/.test(n) ? [p] : [];
});

let bad = 0;
for (const f of ROOTS.flatMap(walk)) {
  readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    if (line.includes("theme-ok")) return; // escape hatch: add `// theme-ok` on a line that really needs a literal
    for (const [re, why] of rules) {
      re.lastIndex = 0;
      if (re.test(line)) { console.error(`${f}:${i + 1}  ${why}\n    ${line.trim().slice(0, 140)}`); bad++; }
    }
  });
}
if (bad) { console.error(`\n${bad} hard-coded style(s) found.`); process.exit(1); }
console.log("theme check passed: no hard-coded colors or fonts.");
