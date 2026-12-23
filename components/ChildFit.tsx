"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Cake } from "lucide-react";
import { OLDEST_MONTHS, ageInMonths, ageText, readBirthday } from "@/lib/childAge";
import { ageLabel } from "@/lib/taxonomy";

/** One line about the parent's own child, from the birthday saved on this device. Without one, it links to the finder. */
export default function ChildFit({ min, max }: { min: number | null; max: number | null }) {
  const [months, setMonths] = useState<number | null>(null);
  useEffect(() => { const b = readBirthday(); if (b) setMonths(ageInMonths(b, new Date())); }, []);
  const link = "font-semibold text-primary underline underline-offset-4";
  let text: React.ReactNode = <>Not sure? <Link href="/#birthday" className={link}>Enter your child&rsquo;s birthday</Link> and we&rsquo;ll check for you.</>;
  if (months !== null && months >= 0 && months < OLDEST_MONTHS) {
    const from = ageLabel(min, null)?.replace("+", "");
    text = months < (min ?? 0) ? <>Your child is {ageText(months)} old. <b className="font-semibold">Wait until {from}</b> before giving them this toy.</>
      : max !== null && months > max ? <>Your child is {ageText(months)} old, so they may find this toy too easy.</>
      : <>Your child is {ageText(months)} old. <b className="font-semibold">This toy suits their age.</b></>;
  }
  return (
    <p className="mt-6 flex items-start gap-3 rounded-2xl bg-surface px-4 py-3.5 text-[15px] leading-6 text-ink">
      <Cake className="mt-0.5 h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" /><span>{text}</span>
    </p>
  );
}
