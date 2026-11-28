import type { Season } from "./types";

export type ParticleMode = "snow" | "leaves" | "petals" | "rain" | "motes";

export interface SeasonVisualConfig {
  id: string;
  backdropUrl: string;
  backdropName: string;
  particleMode: ParticleMode;
  particleCount: number;
  speed: [number, number];
  wind: [number, number];
  radius: [number, number];
  rotationSpeed: [number, number];
  opacity: [number, number];
  enable3DRotation: boolean;
  /** Snowfall/circle color in dark vs light theme. */
  particleColor: { dark: string; light: string };
  /** RGB strings ("r, g, b") for ambient floating motes. */
  moteColors: readonly string[];
}

const COLD_OR_ALPINE_PROFILES = new Set([
  "northern-temperate",
  "southern-temperate",
  "in-himalayan",
]);

const COASTAL_OR_TROPICAL_SUMMER_PROFILES = new Set([
  "in-southwest-coast",
  "in-coromandel-coast",
  "au-tropical-north",
  "equatorial-tropical",
  "maritime-monsoon-south",
  "southern-temperate",
  "se-asia-monsoon",
  "sri-lanka-monsoon",
]);

const BREEZE_SPRING_PROFILES = new Set([
  "in-north-plains",
  "in-himalayan",
  "southern-temperate",
  "pakistan-plains",
]);

const RAINFOREST_MONSOON_PROFILES = new Set([
  "in-southwest-coast",
  "se-asia-monsoon",
  "equatorial-tropical",
  "maritime-monsoon-south",
  "au-tropical-north",
  "sri-lanka-monsoon",
]);

/** All seasonal backdrop asset paths served from `public/images/seasons/`. */
export const SEASON_BACKDROP_URLS = [
  "/images/seasons/spring-sakura.webp",
  "/images/seasons/spring-breeze.webp",
  "/images/seasons/summer-coast.webp",
  "/images/seasons/summer-sunlit.webp",
  "/images/seasons/monsoon-woods.webp",
  "/images/seasons/monsoon-clouds.webp",
  "/images/seasons/post-monsoon.webp",
  "/images/seasons/autumn.webp",
  "/images/seasons/winter-frost.webp",
  "/images/seasons/winter-mist.webp",
] as const;

/**
 * Picks the backdrop artwork and particle preset from both the active season
 * and the user's regional climate profile (e.g., alpine winter snow vs mild
 * coastal winter, or rainforest monsoon vs inland cloud monsoon).
 */
export function resolveSeasonVisuals(
  season: Season,
  climateProfile?: string | null,
): SeasonVisualConfig {
  const profile = climateProfile ?? "northern-temperate";

  switch (season) {
    case "winter": {
      const isCold = COLD_OR_ALPINE_PROFILES.has(profile);
      return {
        id: isCold ? "winter-frost" : "winter-mist",
        backdropUrl: isCold
          ? "/images/seasons/winter-frost.webp"
          : "/images/seasons/winter-mist.webp",
        backdropName: isCold ? "Snowy Summit" : "Frostbearing Mist",
        particleMode: "snow",
        particleCount: isCold ? 95 : 55,
        speed: isCold ? [0.9, 2.4] : [0.6, 1.8],
        wind: isCold ? [-0.4, 1.4] : [-0.2, 0.9],
        radius: isCold ? [1.8, 4.8] : [1.6, 4.2],
        rotationSpeed: [0, 0],
        opacity: [0.8, 1],
        enable3DRotation: false,
        particleColor: { dark: "#e0f7ff", light: "#0284c7" },
        moteColors: ["153, 255, 255", "224, 242, 254", "110, 247, 246", "255, 255, 255"],
      };
    }

    case "autumn":
      return {
        id: "autumn",
        backdropUrl: "/images/seasons/autumn.webp",
        backdropName: "Autumn Maple-Viewing",
        particleMode: "leaves",
        particleCount: 42,
        speed: [0.9, 2.1],
        wind: [-0.3, 1.6],
        radius: [14, 24],
        rotationSpeed: [-1.4, 1.4],
        opacity: [0.8, 1],
        enable3DRotation: true,
        particleColor: { dark: "#f59e0b", light: "#d97706" },
        moteColors: ["251, 146, 60", "255, 215, 0", "248, 113, 113", "110, 247, 246"],
      };

    case "spring": {
      const isBreeze = BREEZE_SPRING_PROFILES.has(profile);
      return {
        id: isBreeze ? "spring-breeze" : "spring-sakura",
        backdropUrl: isBreeze
          ? "/images/seasons/spring-breeze.webp"
          : "/images/seasons/spring-sakura.webp",
        backdropName: isBreeze ? "Windrise Blessing" : "Sacred Sakura",
        particleMode: "petals",
        particleCount: isBreeze ? 40 : 50,
        speed: [0.7, 1.8],
        wind: [0.2, 1.8],
        radius: [12, 20],
        rotationSpeed: [-1.2, 1.2],
        opacity: [0.75, 0.98],
        enable3DRotation: true,
        particleColor: { dark: "#fbcfe8", light: "#ec4899" },
        moteColors: ["249, 168, 212", "110, 247, 246", "165, 200, 59", "255, 255, 255"],
      };
    }

    case "monsoon": {
      const isRainforest = RAINFOREST_MONSOON_PROFILES.has(profile);
      return {
        id: isRainforest ? "monsoon-woods" : "monsoon-clouds",
        backdropUrl: isRainforest
          ? "/images/seasons/monsoon-woods.webp"
          : "/images/seasons/monsoon-clouds.webp",
        backdropName: isRainforest ? "Shimmering Woods" : "Rainjade Rite",
        particleMode: "rain",
        particleCount: isRainforest ? 95 : 75,
        speed: [11, 17],
        wind: [0.16, 0.22],
        radius: [16, 30],
        rotationSpeed: [0, 0],
        opacity: [0.6, 0.9],
        enable3DRotation: false,
        particleColor: { dark: "#67e8f9", light: "#0284c7" },
        moteColors: ["58, 203, 255", "110, 247, 246", "52, 211, 153", "224, 242, 254"],
      };
    }

    case "post-monsoon":
      return {
        id: "post-monsoon",
        backdropUrl: "/images/seasons/post-monsoon.webp",
        backdropName: "Adeptal Valley",
        particleMode: "leaves",
        particleCount: 24,
        speed: [0.5, 1.4],
        wind: [-0.2, 0.9],
        radius: [12, 20],
        rotationSpeed: [-0.8, 0.8],
        opacity: [0.7, 0.95],
        enable3DRotation: true,
        particleColor: { dark: "#5eead4", light: "#0d9488" },
        moteColors: ["110, 247, 246", "255, 215, 0", "165, 200, 59", "58, 203, 255"],
      };

    case "summer":
    default: {
      const isCoastal = COASTAL_OR_TROPICAL_SUMMER_PROFILES.has(profile);
      return {
        id: isCoastal ? "summer-coast" : "summer-sunlit",
        backdropUrl: isCoastal
          ? "/images/seasons/summer-coast.webp"
          : "/images/seasons/summer-sunlit.webp",
        backdropName: isCoastal ? "Coastal Midsummer" : "Sunlit Stone",
        particleMode: "motes",
        particleCount: 30,
        speed: [0.4, 1.0],
        wind: [-0.4, 0.7],
        radius: [1.8, 4.0],
        rotationSpeed: [0, 0],
        opacity: [0.7, 0.95],
        enable3DRotation: false,
        particleColor: isCoastal
          ? { dark: "#fde047", light: "#0284c7" }
          : { dark: "#fde047", light: "#d97706" },
        moteColors: isCoastal
          ? ["58, 203, 255", "110, 247, 246", "255, 215, 0", "255, 255, 255"]
          : ["255, 215, 0", "255, 110, 80", "165, 200, 59", "110, 247, 246"],
      };
    }
  }
}
