import { NextRequest, NextResponse } from "next/server";
import { detectSeasonFromRequest } from "@/lib/season/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/season: guesses the visitor's current season from IP geolocation
 * headers (or public IP / timezone fallback) without GPS or weather APIs.
 */
export async function GET(req: NextRequest) {
  const result = await detectSeasonFromRequest(req);
  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "private, no-store",
    },
  });
}
