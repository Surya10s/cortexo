import { Check, TriangleAlert } from "lucide-react";
import ChildFit from "./ChildFit";
import { ENJOYS } from "@/lib/taxonomy";

/**
 * "Is this toy right for your child?" Every line comes from the toy's own details in the admin (age, skills, safety text, play ideas),
 * so nothing is claimed that the shop has not entered.
 */
export default function RightForChild({ age, min, max, skills, safety, together }: {
  age: string; min: number | null; max: number | null; skills: { slug: string; label: string }[]; safety?: string | null; together: boolean;
}) {
  const enjoys = skills.map((s) => ENJOYS[s.slug]).filter(Boolean).slice(0, 2);
  const practises = skills.slice(0, 3).map((s) => s.label.toLowerCase().replace("stem", "STEM"));
  const list = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
  // The warning itself, word for word: the sentence in the safety text that mentions small parts, magnets or an age limit.
  const warnings = (safety ?? "").split(/(?<=[.!])\s+/).filter((s) => /small parts|small pieces|magnet|choking|not suitable/i.test(s)).slice(0, 3);
  const lines = [
    enjoys.length > 0 && `Great for children who enjoy ${list(enjoys)}.`,
    practises.length > 0 && `Gives them practice in ${list(practises)}.`,
    together && "Comes with ideas for playing together.",
  ].filter((x): x is string => !!x);

  return (
    <section aria-labelledby="fit-h" id="right-for-my-child" className="container-x mt-14 scroll-mt-28 sm:mt-20">
      <div className="grid gap-8 rounded-[1.75rem] bg-mint p-6 sm:rounded-[2.25rem] sm:p-10 lg:grid-cols-[1fr_1.4fr] lg:gap-14 lg:p-12">
        <div>
          <h2 id="fit-h" className="section-title">Is this toy right for your child?</h2>
          <p className="mt-5 text-[15px] text-ink-soft">Recommended age</p>
          <p className="font-heading text-3xl font-bold leading-tight text-ink sm:text-4xl">{age}</p>
        </div>
        <div>
          <ul className="space-y-3 text-base leading-7 text-ink sm:text-[17px]">
            {lines.map((l) => <li key={l} className="flex gap-3"><Check className="mt-1 h-5 w-5 shrink-0 text-success" aria-hidden="true" />{l}</li>)}
            {warnings.length > 0 && <li className="flex gap-3"><TriangleAlert className="mt-1 h-5 w-5 shrink-0 text-danger" aria-hidden="true" /><span className="font-semibold">{warnings.join(" ")}</span></li>}
          </ul>
          <ChildFit min={min} max={max} />
          <p className="mt-3 text-sm text-ink-soft">If the box shows a different age, follow the box.</p>
        </div>
      </div>
    </section>
  );
}
