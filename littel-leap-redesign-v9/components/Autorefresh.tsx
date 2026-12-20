"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Re-fetches the server component a few times while payment confirmation is pending.
export default function AutoRefresh({ times = 6, everyMs = 3000 }: { times?: number; everyMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    let n = 0;
    const t = setInterval(() => {
      router.refresh();
      if (++n >= times) clearInterval(t);
    }, everyMs);
    return () => clearInterval(t);
  }, [router, times, everyMs]);
  return null;
}