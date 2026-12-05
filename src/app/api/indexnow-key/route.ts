import { NextResponse } from "next/server";

/**
 * Serves the IndexNow verification key for Bing, Yandex, Naver, Seznam, and Yep.
 * Referenced as `keyLocation` when submitting URLs via `pnpm indexnow:ping`.
 */
export function GET() {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!key) {
    return new NextResponse("IndexNow key not configured", { status: 404 });
  }

  return new NextResponse(key, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
