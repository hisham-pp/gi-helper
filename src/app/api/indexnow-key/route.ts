import { NextRequest, NextResponse } from "next/server";

/**
 * Serves the IndexNow verification key for Bing, Yandex, Naver, Seznam, and Yep.
 * Rewritten from `/<key>.txt` in next.config.ts so it sits at root scope and
 * authorizes all site URLs during `pnpm indexnow:ping`.
 */
export function GET(request: NextRequest) {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!key) {
    return new NextResponse("IndexNow key not configured", { status: 404 });
  }

  const requestedKey = request.nextUrl.searchParams.get("key");
  if (requestedKey && requestedKey !== key) {
    return new NextResponse("Not found", { status: 404 });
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
