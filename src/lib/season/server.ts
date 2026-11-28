import type { NextRequest } from "next/server";
import { clientIp } from "@/lib/server/request-client";
import {
  guessGeoFromTimezone,
  parseIpWhoPayload,
  resolveSeasonFromLocation,
} from "./detect";
import type { DetectedSeason, GeoLocationHint } from "./types";

export interface SeasonRequestLike {
  headers: Pick<Headers, "get">;
  nextUrl?: { searchParams: URLSearchParams };
}

function decodeHeaderValue(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    return decodeURIComponent(trimmed);
  } catch {
    return trimmed;
  }
}

/** True when `ip` looks like a routable public IPv4/IPv6 address (not localhost/RFC1918). */
export function isPublicIp(ip: string): boolean {
  if (!ip || ip === "unknown") return false;
  const lower = ip.toLowerCase();
  if (lower === "::1" || lower.startsWith("fc") || lower.startsWith("fd") || lower.startsWith("fe80:")) {
    return false;
  }
  const v4 = lower.startsWith("::ffff:") ? lower.slice(7) : lower;
  const parts = v4.split(".");
  if (parts.length === 4) {
    const nums = parts.map((p) => Number.parseInt(p, 10));
    if (nums.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return false;
    const [a, b] = nums;
    if (a === 0 || a === 10 || a === 127) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 100 && b >= 64 && b <= 127) return false;
  }
  return true;
}

/** Reads Vercel Edge/Server geolocation headers when deployed on Vercel. */
export function geoFromVercelHeaders(
  headers: Pick<Headers, "get">,
  timeZone?: string | null,
): GeoLocationHint | null {
  const countryCode = decodeHeaderValue(headers.get("x-vercel-ip-country"));
  const regionCode = decodeHeaderValue(headers.get("x-vercel-ip-country-region"));
  const city = decodeHeaderValue(headers.get("x-vercel-ip-city"));
  const latRaw = headers.get("x-vercel-ip-latitude");
  const latitude = latRaw ? Number.parseFloat(latRaw) : null;
  const headerTz = decodeHeaderValue(headers.get("x-vercel-ip-timezone"));

  if (!countryCode && (latitude === null || Number.isNaN(latitude))) {
    return null;
  }

  return {
    countryCode,
    regionCode,
    city,
    latitude: latitude !== null && Number.isFinite(latitude) ? latitude : null,
    timeZone: timeZone || headerTz,
  };
}

/**
 * Resolves the caller's seasonal theme on the server without asking for GPS:
 * 1. Vercel IP geolocation headers (zero external requests)
 * 2. ipwho.is lookup for public client IPs when headers are unavailable
 * 3. Browser-provided IANA timezone hint (`?tz=...`)
 * 4. Northern Hemisphere fallback
 */
export async function detectSeasonFromRequest(
  req: SeasonRequestLike,
  options: { timeZone?: string | null } = {},
): Promise<DetectedSeason> {
  const timeZone = options.timeZone ?? req.nextUrl?.searchParams.get("tz") ?? null;

  const vercelGeo = geoFromVercelHeaders(req.headers, timeZone);
  if (vercelGeo) {
    return resolveSeasonFromLocation(vercelGeo, { source: "vercel-headers" });
  }

  const ip = clientIp(req as NextRequest);
  if (isPublicIp(ip)) {
    try {
      const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
        cache: "no-store",
        signal: AbortSignal.timeout(1500),
      });
      if (res.ok) {
        const geo = parseIpWhoPayload(await res.json(), timeZone);
        if (geo) {
          return resolveSeasonFromLocation(geo, { source: "ipwho" });
        }
      }
    } catch {
      // Upstream timeout or network error: gracefully fall through.
    }
  }

  const tzGeo = guessGeoFromTimezone(timeZone);
  if (tzGeo) {
    return resolveSeasonFromLocation(tzGeo, { source: "timezone" });
  }

  return resolveSeasonFromLocation({ timeZone }, { source: "fallback" });
}
