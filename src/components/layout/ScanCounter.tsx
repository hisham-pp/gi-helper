"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ScanLine } from "lucide-react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { useScanStats } from "@/lib/stats/use-scan-stats";

const NUMBER = new Intl.NumberFormat("en-US");

/**
 * "1,234 scans so far" in the footer of the home page (see lib/scan-stats).
 * Loads the totals, then follows them live over Realtime while the home page
 * is open, with a little pop when someone's scan lands. The footer stays
 * mounted, so it also catches the totals this visitor's own scan returns.
 * Hidden until there's a first scan.
 */
export function ScanCounter() {
  const onHome = usePathname() === "/";
  const { stats } = useScanStats(onHome);
  const numberRef = useRef<HTMLElement>(null);
  const shownTotalRef = useRef<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  // Pop the number when the total goes up after it's on screen
  const total = stats?.total ?? null;
  useEffect(() => {
    const previous = shownTotalRef.current;
    shownTotalRef.current = total;
    if (previous === null || total === null || total <= previous || reducedMotion) return;
    numberRef.current?.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.35)", color: "rgb(103, 232, 249)", offset: 0.4 },
        { transform: "scale(1)" },
      ],
      { duration: 520, easing: "ease-out" },
    );
  }, [total, reducedMotion]);

  if (!onHome || !stats || stats.total < 1) return null;

  const { screenshot, video, ai } = stats.byScanner;
  return (
    <p
      className="flex items-center gap-1.5"
      title={`Screenshots ${NUMBER.format(screenshot)} · Video ${NUMBER.format(video)} · AI Vision ${NUMBER.format(ai)}`}
    >
      <ScanLine className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
      <span aria-live="polite">
        <strong ref={numberRef} className="inline-block font-mono font-semibold text-white/95 dark:text-white/85">
          {NUMBER.format(stats.total)}
        </strong>{" "}
        {stats.total === 1 ? "scan" : "scans"} so far
      </span>
    </p>
  );
}
