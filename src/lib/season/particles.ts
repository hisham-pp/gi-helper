"use client";

import type { ParticleMode } from "./visuals";

const svgCache = new Map<string, HTMLImageElement[]>();

function toImage(svg: string): HTMLImageElement {
  const img = new Image();
  img.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  return img;
}

const LEAF_SVGS = [
  // Crimson maple leaf
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#dc2626" d="M16 2l2.6 6.2 5.9-2.2-1.9 5.9 6.4 1.6-4.7 4.2 3.2 4.5-6.4-.8-1.5 5.4L16 23l-3.6 3.8-1.5-5.4-6.4.8 3.2-4.5-4.7-4.2 6.4-1.6-1.9-5.9 5.9 2.2z"/><path stroke="#fde68a" stroke-width="1.2" stroke-linecap="round" d="M16 10v19"/></svg>`,
  // Burnt orange / amber leaf
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#ea580c" d="M16 3c5 4 9 10 7 16-1.5 4.2-4.2 6.5-7 7.5-2.8-1-5.5-3.3-7-7.5C7 13 11 7 16 3z"/><path stroke="#fef3c7" stroke-width="1.2" stroke-linecap="round" d="M16 8v21"/></svg>`,
  // Golden amber leaf
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#d97706" d="M16 2l2.6 6.2 5.9-2.2-1.9 5.9 6.4 1.6-4.7 4.2 3.2 4.5-6.4-.8-1.5 5.4L16 23l-3.6 3.8-1.5-5.4-6.4.8 3.2-4.5-4.7-4.2 6.4-1.6-1.9-5.9 5.9 2.2z"/></svg>`,
];

const POST_MONSOON_LEAF_SVGS = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#14b8a6" d="M16 3c5 4 9 10 7 16-1.5 4.2-4.2 6.5-7 7.5-2.8-1-5.5-3.3-7-7.5C7 13 11 7 16 3z"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#f59e0b" d="M16 3c5 4 9 10 7 16-1.5 4.2-4.2 6.5-7 7.5-2.8-1-5.5-3.3-7-7.5C7 13 11 7 16 3z"/></svg>`,
];

const PETAL_SVGS_DARK = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#fbcfe8" d="M12 2c3.5 3.5 6 8 4.8 12.6-.9 3.2-3 5.2-4.8 6.4-1.8-1.2-3.9-3.2-4.8-6.4C6 10 8.5 5.5 12 2z"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#f472b6" d="M12 2c4 3 6.5 7.5 5 12-1 3.3-3.2 5.4-5 6.8-1.8-1.4-4-3.5-5-6.8C5.5 9.5 8 5 12 2z"/></svg>`,
];

const PETAL_SVGS_LIGHT = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#ec4899" d="M12 2c3.5 3.5 6 8 4.8 12.6-.9 3.2-3 5.2-4.8 6.4-1.8-1.2-3.9-3.2-4.8-6.4C6 10 8.5 5.5 12 2z"/></svg>`,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#f43f5e" d="M12 2c4 3 6.5 7.5 5 12-1 3.3-3.2 5.4-5 6.8-1.8-1.4-4-3.5-5-6.8C5.5 9.5 8 5 12 2z"/></svg>`,
];

/**
 * Returns cached SVG sprite images for `react-snowfall` based on particle mode
 * and active color theme (or `undefined` for native circular snow/motes or directional rain).
 */
export function getSeasonParticleImages(
  mode: ParticleMode,
  visualId?: string,
  theme: "dark" | "light" = "dark",
): HTMLImageElement[] | undefined {
  if (
    typeof window === "undefined" ||
    mode === "snow" ||
    mode === "motes" ||
    mode === "rain"
  ) {
    return undefined;
  }

  const cacheKey = `${mode}:${visualId ?? ""}:${theme}`;
  const cached = svgCache.get(cacheKey);
  if (cached) return cached;

  let svgs: string[];
  if (mode === "leaves") {
    svgs = visualId === "post-monsoon" ? POST_MONSOON_LEAF_SVGS : LEAF_SVGS;
  } else {
    svgs = theme === "light" ? PETAL_SVGS_LIGHT : PETAL_SVGS_DARK;
  }

  const images = svgs.map(toImage);
  svgCache.set(cacheKey, images);
  return images;
}
