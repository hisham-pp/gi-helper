import type { GeoLocationHint, MonthlySeasonCalendar, Season, SeasonMetadata } from "./types";

/** Standard Northern Hemisphere meteorological seasons (Jan–Dec). */
export const NORTHERN_TEMPERATE: MonthlySeasonCalendar = [
  "winter", // Jan
  "winter", // Feb
  "spring", // Mar
  "spring", // Apr
  "spring", // May
  "summer", // Jun
  "summer", // Jul
  "summer", // Aug
  "autumn", // Sep
  "autumn", // Oct
  "autumn", // Nov
  "winter", // Dec
];

/** Standard Southern Hemisphere meteorological seasons (Jan–Dec). */
export const SOUTHERN_TEMPERATE: MonthlySeasonCalendar = [
  "summer", // Jan
  "summer", // Feb
  "autumn", // Mar
  "autumn", // Apr
  "autumn", // May
  "winter", // Jun
  "winter", // Jul
  "winter", // Aug
  "spring", // Sep
  "spring", // Oct
  "spring", // Nov
  "summer", // Dec
];

/** Equatorial regions near 0° latitude: warm dry/wet cycles instead of frost winter. */
export const EQUATORIAL_TROPICAL: MonthlySeasonCalendar = [
  "monsoon",
  "summer",
  "summer",
  "monsoon",
  "monsoon",
  "summer",
  "summer",
  "summer",
  "summer",
  "monsoon",
  "monsoon",
  "monsoon",
];

/** Northern tropical monsoon belt (South/SE Asia mainland). */
export const TROPICAL_MONSOON_NORTH: MonthlySeasonCalendar = [
  "winter", // Jan (cool dry)
  "winter", // Feb
  "summer", // Mar (hot dry)
  "summer", // Apr
  "summer", // May
  "monsoon", // Jun (SW monsoon)
  "monsoon", // Jul
  "monsoon", // Aug
  "monsoon", // Sep
  "post-monsoon", // Oct
  "post-monsoon", // Nov
  "winter", // Dec
];

/** Southern tropical monsoon belt (Indonesia, northern Australia tropics). */
export const TROPICAL_MONSOON_SOUTH: MonthlySeasonCalendar = [
  "monsoon", // Jan (wet season)
  "monsoon", // Feb
  "monsoon", // Mar
  "post-monsoon", // Apr
  "summer", // May (warm dry)
  "summer", // Jun
  "summer", // Jul
  "summer", // Aug
  "summer", // Sep
  "summer", // Oct
  "monsoon", // Nov (wet onset)
  "monsoon", // Dec
];

/** India — Southwest Coast (Kerala, Coastal Karnataka, Goa, Lakshadweep). */
export const IN_SOUTHWEST_COAST: MonthlySeasonCalendar = [
  "winter", // Jan (mild dry)
  "winter", // Feb
  "summer", // Mar
  "summer", // Apr
  "summer", // May
  "monsoon", // Jun (heavy SW monsoon)
  "monsoon", // Jul
  "monsoon", // Aug
  "monsoon", // Sep
  "post-monsoon", // Oct (retreating / NE rains)
  "post-monsoon", // Nov
  "winter", // Dec
];

/** India — Coromandel Coast (Tamil Nadu, Puducherry): peak monsoon is Oct–Dec. */
export const IN_COROMANDEL_COAST: MonthlySeasonCalendar = [
  "winter", // Jan
  "winter", // Feb
  "summer", // Mar
  "summer", // Apr
  "summer", // May
  "summer", // Jun (rain-shadow during SW monsoon)
  "summer", // Jul
  "summer", // Aug
  "summer", // Sep
  "monsoon", // Oct (NE monsoon)
  "monsoon", // Nov
  "monsoon", // Dec
];

/** India — Himalayan belt (J&K, Ladakh, HP, Uttarakhand, Sikkim, Arunachal). */
export const IN_HIMALAYAN: MonthlySeasonCalendar = [
  "winter", // Jan
  "winter", // Feb
  "spring", // Mar
  "spring", // Apr
  "summer", // May
  "summer", // Jun
  "monsoon", // Jul
  "monsoon", // Aug
  "monsoon", // Sep
  "autumn", // Oct
  "autumn", // Nov
  "winter", // Dec
];

/** India — North/Northwest plains (Delhi, Punjab, Haryana, Rajasthan, UP, Gujarat, MP). */
export const IN_NORTH_PLAINS: MonthlySeasonCalendar = [
  "winter", // Jan
  "winter", // Feb
  "spring", // Mar (pleasant spring / early warmth)
  "summer", // Apr
  "summer", // May
  "summer", // Jun (late monsoon onset)
  "monsoon", // Jul
  "monsoon", // Aug
  "monsoon", // Sep
  "post-monsoon", // Oct
  "autumn", // Nov
  "winter", // Dec
];

/** Sri Lanka — Northeast dry/monsoon vs Southwest wet zone share distinct peaks. */
export const LK_SOUTHWEST: MonthlySeasonCalendar = [
  "summer",
  "summer",
  "summer",
  "post-monsoon",
  "monsoon",
  "monsoon",
  "monsoon",
  "monsoon",
  "monsoon",
  "post-monsoon",
  "post-monsoon",
  "winter",
];

export interface RegionalSeasonRule {
  profileId: string;
  label: string;
  countryCode: string;
  /** ISO 3166-2 subdivision codes (uppercase, e.g. "KL", "TN", "CA"). */
  regionCodes?: readonly string[];
  /** Normalized region/state names (lowercase). */
  regionNames?: readonly string[];
  /** Normalized city names (lowercase) for sub-regional overrides. */
  cities?: readonly string[];
  calendar: MonthlySeasonCalendar;
}

/**
 * Ordered regional overrides (checked before country-wide profiles).
 * Add new micro-climates here without touching detection logic.
 */
export const REGIONAL_SEASON_RULES: readonly RegionalSeasonRule[] = [
  {
    profileId: "in-southwest-coast",
    label: "Southwest Coast Monsoon (India)",
    countryCode: "IN",
    regionCodes: ["KL", "GA", "LD"],
    regionNames: ["kerala", "goa", "lakshadweep"],
    cities: ["tirur", "kochi", "kozhikode", "thiruvananthapuram", "mangalore", "panaji"],
    calendar: IN_SOUTHWEST_COAST,
  },
  {
    profileId: "in-coromandel-coast",
    label: "Coromandel Northeast Monsoon (India)",
    countryCode: "IN",
    regionCodes: ["TN", "PY"],
    regionNames: ["tamil nadu", "puducherry", "pondicherry"],
    cities: ["chennai", "madurai", "coimbatore", "puducherry"],
    calendar: IN_COROMANDEL_COAST,
  },
  {
    profileId: "in-himalayan",
    label: "Himalayan Alpine (India)",
    countryCode: "IN",
    regionCodes: ["JK", "LA", "HP", "UK", "UT", "SK", "AR"],
    regionNames: [
      "jammu and kashmir",
      "jammu & kashmir",
      "ladakh",
      "himachal pradesh",
      "uttarakhand",
      "sikkim",
      "arunachal pradesh",
    ],
    cities: ["shimla", "manali", "leh", "srinagar", "dehradun", "gangtok"],
    calendar: IN_HIMALAYAN,
  },
  {
    profileId: "in-north-plains",
    label: "Northern Plains & Arid West (India)",
    countryCode: "IN",
    regionCodes: ["DL", "PB", "HR", "CH", "RJ", "UP", "GJ", "MP"],
    regionNames: [
      "delhi",
      "national capital territory of delhi",
      "punjab",
      "haryana",
      "chandigarh",
      "rajasthan",
      "uttar pradesh",
      "gujarat",
      "madhya pradesh",
    ],
    cities: ["new delhi", "delhi", "jaipur", "ahmedabad", "lucknow", "chandigarh"],
    calendar: IN_NORTH_PLAINS,
  },
  {
    profileId: "au-tropical-north",
    label: "Tropical Northern Australia",
    countryCode: "AU",
    regionCodes: ["NT"],
    regionNames: ["northern territory"],
    cities: ["darwin", "cairns", "townsville", "broome"],
    calendar: TROPICAL_MONSOON_SOUTH,
  },
  {
    profileId: "jp-subtropical-south",
    label: "Subtropical Okinawa (Japan)",
    countryCode: "JP",
    regionCodes: ["47"],
    regionNames: ["okinawa"],
    cities: ["naha"],
    calendar: TROPICAL_MONSOON_NORTH,
  },
];

export interface CountrySeasonProfile {
  profileId: string;
  label: string;
  calendar: MonthlySeasonCalendar;
}

/** Country-level climate defaults used when no finer regional rule matches. */
export const COUNTRY_SEASON_PROFILES: Readonly<Record<string, CountrySeasonProfile>> = {
  IN: {
    profileId: "in-monsoon-default",
    label: "Indian Monsoon Climate",
    calendar: TROPICAL_MONSOON_NORTH,
  },
  BD: {
    profileId: "south-asia-monsoon",
    label: "South Asian Monsoon",
    calendar: TROPICAL_MONSOON_NORTH,
  },
  NP: {
    profileId: "south-asia-monsoon",
    label: "Himalayan & Monsoon",
    calendar: IN_HIMALAYAN,
  },
  LK: {
    profileId: "sri-lanka-monsoon",
    label: "Sri Lankan Monsoon",
    calendar: LK_SOUTHWEST,
  },
  PK: {
    profileId: "pakistan-plains",
    label: "Subtropical Monsoon & Plains",
    calendar: IN_NORTH_PLAINS,
  },
  MM: { profileId: "se-asia-monsoon", label: "Southeast Asian Monsoon", calendar: TROPICAL_MONSOON_NORTH },
  TH: { profileId: "se-asia-monsoon", label: "Southeast Asian Monsoon", calendar: TROPICAL_MONSOON_NORTH },
  KH: { profileId: "se-asia-monsoon", label: "Southeast Asian Monsoon", calendar: TROPICAL_MONSOON_NORTH },
  LA: { profileId: "se-asia-monsoon", label: "Southeast Asian Monsoon", calendar: TROPICAL_MONSOON_NORTH },
  VN: { profileId: "se-asia-monsoon", label: "Southeast Asian Monsoon", calendar: TROPICAL_MONSOON_NORTH },
  PH: { profileId: "se-asia-monsoon", label: "Tropical Monsoon", calendar: TROPICAL_MONSOON_NORTH },
  MY: { profileId: "equatorial-tropical", label: "Equatorial Tropical", calendar: EQUATORIAL_TROPICAL },
  SG: { profileId: "equatorial-tropical", label: "Equatorial Tropical", calendar: EQUATORIAL_TROPICAL },
  ID: { profileId: "maritime-monsoon-south", label: "Southern Tropical Monsoon", calendar: TROPICAL_MONSOON_SOUTH },
  AU: { profileId: "southern-temperate", label: "Southern Hemisphere Temperate", calendar: SOUTHERN_TEMPERATE },
  NZ: { profileId: "southern-temperate", label: "Southern Hemisphere Temperate", calendar: SOUTHERN_TEMPERATE },
  ZA: { profileId: "southern-temperate", label: "Southern Hemisphere Temperate", calendar: SOUTHERN_TEMPERATE },
  AR: { profileId: "southern-temperate", label: "Southern Hemisphere Temperate", calendar: SOUTHERN_TEMPERATE },
  CL: { profileId: "southern-temperate", label: "Southern Hemisphere Temperate", calendar: SOUTHERN_TEMPERATE },
  BR: { profileId: "southern-temperate", label: "Southern Hemisphere Temperate", calendar: SOUTHERN_TEMPERATE },
  UY: { profileId: "southern-temperate", label: "Southern Hemisphere Temperate", calendar: SOUTHERN_TEMPERATE },
  PY: { profileId: "southern-temperate", label: "Southern Hemisphere Temperate", calendar: SOUTHERN_TEMPERATE },
};

/** Fallback Southern Hemisphere country codes not explicitly listed above. */
export const SOUTHERN_HEMISPHERE_COUNTRIES: ReadonlySet<string> = new Set([
  "AO",
  "BO",
  "BW",
  "FJ",
  "MG",
  "MU",
  "MW",
  "MZ",
  "NA",
  "PE",
  "PG",
  "SZ",
  "TO",
  "TZ",
  "WS",
  "ZM",
  "ZW",
]);

/** Exact IANA timezone -> coarse geographic hint for zero-network fallback. */
export const TIMEZONE_GEO_HINTS: Readonly<Record<string, GeoLocationHint>> = {
  "Asia/Kolkata": { countryCode: "IN" },
  "Asia/Calcutta": { countryCode: "IN" },
  "Asia/Colombo": { countryCode: "LK" },
  "Asia/Dhaka": { countryCode: "BD" },
  "Asia/Kathmandu": { countryCode: "NP" },
  "Asia/Karachi": { countryCode: "PK" },
  "Asia/Bangkok": { countryCode: "TH" },
  "Asia/Singapore": { countryCode: "SG" },
  "Asia/Kuala_Lumpur": { countryCode: "MY" },
  "Asia/Jakarta": { countryCode: "ID" },
  "Asia/Manila": { countryCode: "PH" },
  "Asia/Ho_Chi_Minh": { countryCode: "VN" },
  "Asia/Tokyo": { countryCode: "JP" },
  "Asia/Seoul": { countryCode: "KR" },
  "Asia/Shanghai": { countryCode: "CN" },
  "Europe/London": { countryCode: "GB", city: "London" },
  "Europe/Paris": { countryCode: "FR" },
  "Europe/Berlin": { countryCode: "DE" },
  "America/New_York": { countryCode: "US", city: "New York" },
  "America/Los_Angeles": { countryCode: "US" },
  "America/Chicago": { countryCode: "US" },
  "America/Toronto": { countryCode: "CA" },
  "America/Sao_Paulo": { countryCode: "BR" },
  "America/Argentina/Buenos_Aires": { countryCode: "AR" },
  "America/Santiago": { countryCode: "CL" },
  "Australia/Sydney": { countryCode: "AU", city: "Sydney" },
  "Australia/Melbourne": { countryCode: "AU", city: "Melbourne" },
  "Australia/Brisbane": { countryCode: "AU" },
  "Australia/Perth": { countryCode: "AU" },
  "Australia/Darwin": { countryCode: "AU", regionCode: "NT", city: "Darwin" },
  "Pacific/Auckland": { countryCode: "NZ" },
  "Africa/Johannesburg": { countryCode: "ZA" },
};

/** Display metadata for Settings UI and future theme consumers. */
export const SEASON_METADATA: Readonly<Record<Season, SeasonMetadata>> = {
  spring: {
    label: "Spring",
    description: "Mild breezes and blooming petals",
  },
  summer: {
    label: "Summer",
    description: "Bright warmth and sunlit skies",
  },
  monsoon: {
    label: "Monsoon",
    description: "Tropical rains and lush mist",
  },
  "post-monsoon": {
    label: "Post-Monsoon",
    description: "Cleared skies and gentle humidity",
  },
  autumn: {
    label: "Autumn",
    description: "Crisp air and amber foliage",
  },
  winter: {
    label: "Winter",
    description: "Cool frost and calm nights",
  },
};
