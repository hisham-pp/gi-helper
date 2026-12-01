"use client";

import React, { useEffect, useState } from "react";
import NumberFlow from "@number-flow/react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { useScanStats } from "@/lib/stats/use-scan-stats";

const NUMBER_FORMAT = new Intl.NumberFormat("en-US");

export interface HeaderScanCounterProps {
  /**
   * Optional explicit scan count override.
   * When omitted, subscribes to the app's live `/api/stats/scans` & Realtime store
   * and falls back to `0` if backend scan statistics are unavailable.
   */
  count?: number | null;
  /** Short suffix label shown beside the animated counter. */
  label?: string;
}

/**
 * Minimal text-only live scan counter centered in the top navigation bar (`SiteHeader`).
 * Uses `@number-flow/react` for smooth digit transitions and respects `prefers-reduced-motion`.
 */
export function HeaderScanCounter({
  count,
  label = "scans",
}: HeaderScanCounterProps) {
  const useLiveStore = count === undefined;
  const { stats, loaded } = useScanStats(useLiveStore);
  const reducedMotion = usePrefersReducedMotion();
  const [allowAnimation, setAllowAnimation] = useState(false);

  const resolvedTarget = count !== undefined ? (count ?? 0) : (stats?.total ?? 0);
  const isPlaceholder = useLiveStore && loaded && stats === null;

  useEffect(() => {
    if (allowAnimation) return;
    if (useLiveStore && stats === null) return;
    // Enable NumberFlow animation only after the initial total settles so
    // initial page load does not trigger non-composited digit animations.
    const id = requestAnimationFrame(() => setAllowAnimation(true));
    return () => cancelAnimationFrame(id);
  }, [useLiveStore, stats, allowAnimation]);

  const tooltip = stats
    ? `Total scans: ${NUMBER_FORMAT.format(stats.total)} · Screenshots ${NUMBER_FORMAT.format(stats.byScanner.screenshot)} · Video ${NUMBER_FORMAT.format(stats.byScanner.video)} · AI Vision ${NUMBER_FORMAT.format(stats.byScanner.ai)}`
    : isPlaceholder
      ? "Live scan counter ready"
      : "Total scans";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Scan counter: ${NUMBER_FORMAT.format(resolvedTarget)} ${label}`}
      data-placeholder={isPlaceholder ? "true" : undefined}
      title={tooltip}
      className="inline-flex shrink-0 select-none items-baseline gap-1.5 leading-none text-white/75 dark:text-white/65"
    >
      <NumberFlow
        value={resolvedTarget}
        locales="en-US"
        respectMotionPreference
        animated={allowAnimation && !reducedMotion}
        className="text-base font-bold tabular-nums text-white/95 dark:text-white/90 sm:text-lg md:text-xl"
      />
      <span className="text-xs sm:text-sm">{label}</span>
    </div>
  );
}
