import {
  COUNTRY_SEASON_PROFILES,
  EQUATORIAL_TROPICAL,
  NORTHERN_TEMPERATE,
  REGIONAL_SEASON_RULES,
  SOUTHERN_HEMISPHERE_COUNTRIES,
  SOUTHERN_TEMPERATE,
  TIMEZONE_GEO_HINTS,
} from "./config";
import {
  SEASONS,
  type DetectedSeason,
  type GeoLocationHint,
  type Season,
  type SeasonLocationSummary,
  type SeasonOverride,
} from "./types";

const SEASON_SET = new Set<string>(SEASONS);

export function isValidSeason(value: unknown): value is Season {
  return typeof value === "string" && SEASON_SET.has(value);
}

export function isValidSeasonOverride(value: unknown): value is SeasonOverride {
  return value === "auto" || isValidSeason(value);
}

/** Returns 1–12 for the provided date (and optional IANA timezone). */
export function getMonthNumber(date: Date = new Date(), timeZone?: string | null): number {
  if (timeZone) {
    try {
      const formatted = new Intl.DateTimeFormat("en-US", {
        timeZone,
        month: "numeric",
      }).format(date);
      const parsed = Number.parseInt(formatted, 10);
      if (parsed >= 1 && parsed <= 12) return parsed;
    } catch {
      // Invalid timezone string: fall through to local/UTC month.
    }
  }
  return date.getMonth() + 1;
}

/** Derives coarse geographic hints from an IANA timezone string. */
export function guessGeoFromTimezone(timeZone?: string | null): GeoLocationHint | null {
  if (!timeZone || typeof timeZone !== "string") return null;
  const trimmed = timeZone.trim();
  if (!trimmed) return null;

  const exact = TIMEZONE_GEO_HINTS[trimmed];
  if (exact) return { ...exact, timeZone: trimmed };

  if (trimmed.startsWith("Australia/")) return { countryCode: "AU", timeZone: trimmed };
  if (trimmed.startsWith("Europe/")) return { latitude: 48, timeZone: trimmed };
  if (trimmed.startsWith("America/")) {
    // South American southern-cone zones not in exact map
    if (
      trimmed.includes("Montevideo") ||
      trimmed.includes("Asuncion") ||
      trimmed.includes("Mendoza")
    ) {
      return { latitude: -33, timeZone: trimmed };
    }
    return { latitude: 38, timeZone: trimmed };
  }

  return null;
}

function normalizeLocation(hint: GeoLocationHint): {
  countryCode: string;
  regionCode: string;
  regionName: string;
  city: string;
  latitude: number | null;
  summary: SeasonLocationSummary;
} {
  const countryCode = hint.countryCode?.trim().toUpperCase() || "";
  const regionCode = hint.regionCode?.trim().toUpperCase() || "";
  const regionName = hint.regionName?.trim().toLowerCase() || "";
  const city = hint.city?.trim().toLowerCase() || "";
  const latitude =
    typeof hint.latitude === "number" && Number.isFinite(hint.latitude) ? hint.latitude : null;

  const summary: SeasonLocationSummary = {};
  if (countryCode) summary.countryCode = countryCode;
  if (hint.regionName?.trim()) summary.region = hint.regionName.trim();
  else if (regionCode) summary.region = regionCode;
  if (hint.city?.trim()) summary.city = hint.city.trim();

  return { countryCode, regionCode, regionName, city, latitude, summary };
}

export interface ResolveSeasonOptions {
  date?: Date;
  month?: number;
  source?: DetectedSeason["source"];
}

/**
 * Resolves the most likely seasonal theme from coarse geo hints and month.
 * Resolution order: regional climate rule -> country profile -> latitude/hemisphere -> fallback.
 */
export function resolveSeasonFromLocation(
  hint: GeoLocationHint,
  options: ResolveSeasonOptions = {},
): DetectedSeason {
  const month =
    options.month && options.month >= 1 && options.month <= 12
      ? Math.trunc(options.month)
      : getMonthNumber(options.date, hint.timeZone);
  const monthIdx = month - 1;
  const source = options.source ?? "fallback";
  const norm = normalizeLocation(hint);

  // 1. Sub-national / regional override (e.g., Kerala vs Tamil Nadu vs Himalayas)
  if (norm.countryCode) {
    for (const rule of REGIONAL_SEASON_RULES) {
      if (rule.countryCode !== norm.countryCode) continue;

      const matchesCity = Boolean(norm.city && rule.cities?.includes(norm.city));
      const matchesCode = Boolean(norm.regionCode && rule.regionCodes?.includes(norm.regionCode));
      const matchesName = Boolean(norm.regionName && rule.regionNames?.includes(norm.regionName));

      if (matchesCity || matchesCode || matchesName) {
        return {
          season: rule.calendar[monthIdx],
          source,
          confidence: "region",
          climateProfile: rule.profileId,
          climateLabel: rule.label,
          location: norm.summary,
          month,
        };
      }
    }

    // 2. Country-level climate profile
    const countryProfile = COUNTRY_SEASON_PROFILES[norm.countryCode];
    if (countryProfile) {
      return {
        season: countryProfile.calendar[monthIdx],
        source,
        confidence: "country",
        climateProfile: countryProfile.profileId,
        climateLabel: countryProfile.label,
        location: norm.summary,
        month,
      };
    }

    // 3a. Southern Hemisphere country fallback
    if (SOUTHERN_HEMISPHERE_COUNTRIES.has(norm.countryCode)) {
      return {
        season: SOUTHERN_TEMPERATE[monthIdx],
        source,
        confidence: "hemisphere",
        climateProfile: "southern-temperate",
        climateLabel: "Southern Hemisphere Temperate",
        location: norm.summary,
        month,
      };
    }
  }

  // 3b. Latitude-based hemisphere / equatorial fallback
  if (norm.latitude !== null) {
    if (norm.latitude > -12 && norm.latitude < 12) {
      return {
        season: EQUATORIAL_TROPICAL[monthIdx],
        source,
        confidence: "hemisphere",
        climateProfile: "equatorial-tropical",
        climateLabel: "Equatorial Tropical",
        location: norm.summary,
        month,
      };
    }
    if (norm.latitude < 0) {
      return {
        season: SOUTHERN_TEMPERATE[monthIdx],
        source,
        confidence: "hemisphere",
        climateProfile: "southern-temperate",
        climateLabel: "Southern Hemisphere Temperate",
        location: norm.summary,
        month,
      };
    }
    return {
      season: NORTHERN_TEMPERATE[monthIdx],
      source,
      confidence: "hemisphere",
      climateProfile: "northern-temperate",
      climateLabel: "Northern Hemisphere Temperate",
      location: norm.summary,
      month,
    };
  }

  // 3c. Any known Northern country not in special tables -> Northern temperate
  if (norm.countryCode) {
    return {
      season: NORTHERN_TEMPERATE[monthIdx],
      source,
      confidence: "hemisphere",
      climateProfile: "northern-temperate",
      climateLabel: "Northern Hemisphere Temperate",
      location: norm.summary,
      month,
    };
  }

  // 4. Default Northern Hemisphere calendar
  return {
    season: NORTHERN_TEMPERATE[monthIdx],
    source,
    confidence: "fallback",
    climateProfile: "northern-temperate",
    climateLabel: "Northern Hemisphere Temperate",
    location: norm.summary,
    month,
  };
}

/** Extracts GeoLocationHint from an ipwho.is JSON payload if valid. */
export function parseIpWhoPayload(
  data: unknown,
  timeZone?: string | null,
): GeoLocationHint | null {
  if (!data || typeof data !== "object") return null;
  const record = data as Record<string, unknown>;
  if (record.success === false) return null;

  const countryCode =
    typeof record.country_code === "string" ? record.country_code.trim() : undefined;
  const regionCode =
    typeof record.region_code === "string" ? record.region_code.trim() : undefined;
  const regionName = typeof record.region === "string" ? record.region.trim() : undefined;
  const city = typeof record.city === "string" ? record.city.trim() : undefined;
  const latitude = typeof record.latitude === "number" ? record.latitude : undefined;
  const tzObj =
    record.timezone && typeof record.timezone === "object"
      ? (record.timezone as Record<string, unknown>)
      : null;
  const payloadTz = tzObj && typeof tzObj.id === "string" ? tzObj.id : undefined;

  if (!countryCode && latitude === undefined) return null;

  return {
    countryCode,
    regionCode,
    regionName,
    city,
    latitude,
    timeZone: timeZone ?? payloadTz,
  };
}
