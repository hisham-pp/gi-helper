"use client";

import { useCallback, useEffect, useState } from "react";
import { createLocalStore } from "@/lib/storage";
import {
  getMonthNumber,
  guessGeoFromTimezone,
  isValidSeason,
  isValidSeasonOverride,
  parseIpWhoPayload,
  resolveSeasonFromLocation,
} from "./detect";
import {
  SEASONS,
  type DetectedSeason,
  type SeasonOverride,
  type SeasonState,
} from "./types";

const OVERRIDE_KEY = "gi_season_override";
const CACHE_KEY = "gi_season_auto_cache";
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

interface CachedAutoSeason {
  expiresAt: number;
  month: number;
  detected: DetectedSeason;
}

const VALID_SOURCES = new Set<DetectedSeason["source"]>([
  "vercel-headers",
  "ipwho",
  "timezone",
  "fallback",
]);

const VALID_CONFIDENCES = new Set<DetectedSeason["confidence"]>([
  "region",
  "country",
  "hemisphere",
  "fallback",
]);

function readOverride(stored: unknown): SeasonOverride {
  return isValidSeasonOverride(stored) ? stored : "auto";
}

function readCachedAuto(stored: unknown): CachedAutoSeason | null {
  if (!stored || typeof stored !== "object") return null;
  const obj = stored as Record<string, unknown>;
  if (typeof obj.expiresAt !== "number" || typeof obj.month !== "number") return null;
  if (!obj.detected || typeof obj.detected !== "object") return null;

  const det = obj.detected as Record<string, unknown>;
  if (!isValidSeason(det.season)) return null;
  if (typeof det.source !== "string" || !VALID_SOURCES.has(det.source as DetectedSeason["source"])) {
    return null;
  }
  if (
    typeof det.confidence !== "string" ||
    !VALID_CONFIDENCES.has(det.confidence as DetectedSeason["confidence"])
  ) {
    return null;
  }
  if (typeof det.climateProfile !== "string" || typeof det.climateLabel !== "string") return null;
  if (typeof det.month !== "number" || det.month < 1 || det.month > 12) return null;

  return obj as unknown as CachedAutoSeason;
}

function getBrowserTimeZone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}

const SSR_FALLBACK: DetectedSeason = resolveSeasonFromLocation({}, { source: "fallback" });

function getClientTimezoneFallback(): DetectedSeason {
  const tz = typeof window !== "undefined" ? getBrowserTimeZone() : undefined;
  const tzGeo = guessGeoFromTimezone(tz);
  if (tzGeo) {
    return resolveSeasonFromLocation(tzGeo, { source: "timezone" });
  }
  return resolveSeasonFromLocation({ timeZone: tz }, { source: "fallback" });
}

export const seasonOverrideStore = createLocalStore<SeasonOverride>(
  OVERRIDE_KEY,
  "auto",
  readOverride,
);

export const seasonAutoCacheStore = createLocalStore<CachedAutoSeason | null>(
  CACHE_KEY,
  null,
  readCachedAuto,
);

let inflightDetection: Promise<DetectedSeason> | null = null;

function isCacheFresh(cached: CachedAutoSeason | null, currentMonth: number): cached is CachedAutoSeason {
  if (!cached) return false;
  return cached.month === currentMonth && Date.now() < cached.expiresAt;
}

/**
 * Detects the user's likely seasonal theme without GPS or a weather API.
 * Uses cached result when fresh, otherwise queries `/api/season` (Vercel geo headers /
 * server IP lookup / timezone) and optionally enriches with client `ipwho.is` if
 * no regional match was available on the server.
 */
export async function detectUserSeason(options: { force?: boolean } = {}): Promise<DetectedSeason> {
  const tz = typeof window !== "undefined" ? getBrowserTimeZone() : undefined;
  const currentMonth = getMonthNumber(new Date(), tz);

  if (!options.force) {
    const cached = seasonAutoCacheStore.get();
    if (isCacheFresh(cached, currentMonth)) {
      return cached.detected;
    }
    if (inflightDetection) return inflightDetection;
  }

  const run = async (): Promise<DetectedSeason> => {
    let best: DetectedSeason | null = null;

    if (typeof navigator === "undefined" || navigator.onLine !== false) {
      // 1. Same-origin API (uses Vercel geolocation headers in prod, public IP or tz otherwise)
      try {
        const query = tz ? `?tz=${encodeURIComponent(tz)}` : "";
        const res = await fetch(`/api/season${query}`, { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as Partial<DetectedSeason>;
          if (data && isValidSeason(data.season) && data.source && data.confidence) {
            best = {
              season: data.season,
              source: data.source,
              confidence: data.confidence,
              climateProfile: data.climateProfile ?? "northern-temperate",
              climateLabel: data.climateLabel ?? "Northern Hemisphere Temperate",
              location: data.location ?? {},
              month: typeof data.month === "number" ? data.month : currentMonth,
            };
          }
        }
      } catch {
        // Offline or network error: fall through to client enrichment / timezone fallback.
      }

      // 2. If server lacked regional precision (e.g. local dev or non-Vercel host), try ipwho.is
      if (!best || (best.source !== "vercel-headers" && best.confidence !== "region")) {
        try {
          const res = await fetch("https://ipwho.is/", {
            signal: AbortSignal.timeout(2000),
          });
          if (res.ok) {
            const geo = parseIpWhoPayload(await res.json(), tz);
            if (geo) {
              best = resolveSeasonFromLocation(geo, { source: "ipwho" });
            }
          }
        } catch {
          // Blocked by privacy extension, offline, or timed out: keep server/timezone result.
        }
      }
    }

    const resolved = best ?? getClientTimezoneFallback();
    seasonAutoCacheStore.set({
      expiresAt: Date.now() + CACHE_TTL_MS,
      month: resolved.month,
      detected: resolved,
    });
    return resolved;
  };

  const promise = run().finally(() => {
    if (inflightDetection === promise) inflightDetection = null;
  });
  inflightDetection = promise;
  return promise;
}

/**
 * Reactive hook returning the effective seasonal theme (`override` if set, otherwise
 * regional auto-detection), along with detection metadata and a setter for manual override.
 */
export function useSeason(): SeasonState & {
  isAuto: boolean;
  loading: boolean;
  mounted: boolean;
  setOverride: (next: SeasonOverride) => void;
  refresh: () => Promise<DetectedSeason>;
} {
  const [overrideStore, setOverrideStore] = seasonOverrideStore.useValue();
  const [cached] = seasonAutoCacheStore.useValue();
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
    const tz = getBrowserTimeZone();
    const currentMonth = getMonthNumber(new Date(), tz);
    if (isCacheFresh(seasonAutoCacheStore.get(), currentMonth)) return;

    let cancelled = false;
    setLoading(true);
    detectUserSeason()
      .catch(() => null)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      return await detectUserSeason({ force: true });
    } finally {
      setLoading(false);
    }
  }, []);

  const setOverride = useCallback(
    (next: SeasonOverride) => {
      setOverrideStore(isValidSeasonOverride(next) ? next : "auto");
    },
    [setOverrideStore],
  );

  // Keep SSR and the initial hydration pass identical; reveal browser
  // timezone / localStorage overrides after mount.
  const override: SeasonOverride = mounted ? overrideStore : "auto";
  const detected: DetectedSeason = mounted
    ? (cached?.detected ?? getClientTimezoneFallback())
    : SSR_FALLBACK;

  const isAuto = override === "auto";
  const effectiveSeason = isAuto ? detected.season : override;

  return {
    season: effectiveSeason,
    detectedSeason: detected.season,
    override,
    isAuto,
    source: isAuto ? detected.source : "manual",
    confidence: isAuto ? detected.confidence : "manual",
    climateProfile: detected.climateProfile,
    climateLabel: detected.climateLabel,
    location: detected.location,
    month: detected.month,
    loading,
    mounted,
    setOverride,
    refresh,
  };
}

export { SEASONS };
