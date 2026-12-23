"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Cake } from "lucide-react";
import { OLDEST_MONTHS, ageInMonths, ageText, groupForMonths, readBirthday } from "@/lib/childAge";

/** On an age page, for a parent who used the birthday finder: are they in the right section? Nothing is shown to anyone else. */
export default function ChildAgeNote({ slug }: { slug: string }) {
  const [months, setMonths] = useState<number | null>(null);
  useEffect(() => { const b = readBirthday(); if (b) setMonths(ageInMonths(b, new Date())); }, []);
  if (months === null || months < 0 || months >= OLDEST_MONTHS) return null;

  const group = groupForMonths(months);
  const link = "font-semibold text-primary underline underline-offset-4";
  return (
    <p className="mt-4 flex max-w-2xl items-start gap-3 rounded-2xl bg-lilac px-4 py-3 text-[15px] leading-6 text-ink motion-safe:animate-[fade_.35s_ease-out]">
      <Cake className="mt-0.5 h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
      <span>
        Your child is {ageText(months)} old.{" "}
        {group.slug === slug
          ? <>{months < 36 && "Some toys here are for a little later, so check the starting age on each one. "}<Link href="/#birthday" className={link}>Change date</Link></>
          : <Link href={`/age/${group.slug}`} className={link}>See toys for {group.label}</Link>}
      </span>
    </p>
  );
}
