/** Supported seasonal theme identifiers. */
export const SEASONS = [
  "spring",
  "summer",
  "monsoon",
  "post-monsoon",
  "autumn",
  "winter",
] as const;

export type Season = (typeof SEASONS)[number];

/** User-selectable seasonal setting (`auto` uses regional detection). */
export type SeasonOverride = "auto" | Season;

/** Where the location / season signal came from. */
export type SeasonSource =
  | "manual"
  | "vercel-headers"
  | "ipwho"
  | "timezone"
  | "fallback";

/** Granularity of the seasonal climate match. */
export type SeasonConfidence =
  | "region"
  | "country"
  | "hemisphere"
  | "fallback"
  | "manual";

/** Twelve-month seasonal calendar indexed 0 (January) through 11 (December). */
export type MonthlySeasonCalendar = readonly [
  Season,
  Season,
  Season,
  Season,
  Season,
  Season,
  Season,
  Season,
  Season,
  Season,
  Season,
  Season,
];

/** Coarse geographic hints derived from IP headers, ipwho.is, or timezone. */
export interface GeoLocationHint {
  countryCode?: string | null;
  regionCode?: string | null;
  regionName?: string | null;
  city?: string | null;
  latitude?: number | null;
  timeZone?: string | null;
}

export interface SeasonLocationSummary {
  countryCode?: string;
  region?: string;
  city?: string;
}

/** Resolved seasonal detection output (before or after manual override). */
export interface DetectedSeason {
  season: Season;
  source: Exclude<SeasonSource, "manual">;
  confidence: Exclude<SeasonConfidence, "manual">;
  climateProfile: string;
  climateLabel: string;
  location: SeasonLocationSummary;
  month: number;
}

export interface SeasonState extends Omit<DetectedSeason, "source" | "confidence"> {
  detectedSeason: Season;
  override: SeasonOverride;
  source: SeasonSource;
  confidence: SeasonConfidence;
}

export interface SeasonMetadata {
  label: string;
  description: string;
}
