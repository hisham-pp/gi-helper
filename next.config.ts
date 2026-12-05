import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // NEXT_DIST_DIR=.next-prod lets a production build (and `next start` for the
  // E2E tests) run beside `pnpm dev`, which would otherwise overwrite .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  typedRoutes: true,
  transpilePackages: [
    "@gi/detection-core",
    "@gi/grid-detector",
    "@gi/image-scanner",
    "@gi/artifact-panel",
    "@gi/video-scanner",
    "@gi/scanner",
    "@gi/good",
  ],
  env: {
    NEXT_PUBLIC_BUILD_ID: process.env.NEXT_BUILD_ID ?? `dev-${Date.now()}`,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "enka.network",
      },
      {
        protocol: "https",
        hostname: "static.wikia.nocookie.net",
      },
    ],
  },
  outputFileTracingExcludes: {
    "*": [
      ".git/**/*",
      ".next/cache/**/*",
      "public/images/artifacts/**/*",
      "public/images/boss/**/*",
      "public/images/character-avatars/**/*",
      "public/images/characters/**/*",
      "public/images/consumables/**/*",
      "public/images/enemies/**/*",
      "public/images/map/**/*",
      "public/images/material-thumbs/**/*",
      "public/images/materials/**/*",
      "public/images/weapons/**/*",
    ],
  },
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "@gi/scanner",
      "@gi/good",
      "@gi/grid-detector",
      "@gi/image-scanner",
      "@gi/artifact-panel",
      "@gi/video-scanner",
      "@gi/detection-core",
    ],
  },
  // The database and inventory moved to sub-pages (/db/*, /inventory/*) in 0.0.20
  async redirects() {
    return [
      // Permanent redirects: Google passes PageRank through and stops
      // re-crawling the source URL after the first 301.
      { source: "/db", destination: "/db/materials", permanent: true },
      { source: "/inventory", destination: "/inventory/materials", permanent: true },
      // Old URLs, still linked from outside
      { source: "/materials", destination: "/db/materials", permanent: true },
      { source: "/characters", destination: "/db/characters", permanent: true },
      { source: "/weapons", destination: "/db/weapons", permanent: true },
      { source: "/artifacts", destination: "/db/artifacts", permanent: true },
    ];
  },
  // Files in public/ default to "max-age=0, must-revalidate", so browsers
  // re-check every icon on every visit. These rarely or never change.
  async headers() {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://va.vercel-scripts.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://enka.network https://static.wikia.nocookie.net",
      "media-src 'self' blob:",
      "font-src 'self' data:",
      "worker-src 'self' blob:",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://ipwho.is https://vitals.vercel-insights.com https://va.vercel-scripts.com https://pulse-analytics-sand.vercel.app",
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join("; ");

    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        // Keep API and debug endpoints out of search engine indexes
        source: "/:prefix(api|debug)/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        // Service worker must always check for updates and be allowed at root scope
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        // Fetched as ?v=<content hash> (lib/material-detector/browser.ts): never changes
        source: "/data/:kind(material|weapon|artifact|character)-atlas.webp",
        has: [{ type: "query", key: "v" }],
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // The manifest is how a new atlas is found, so it stays fairly fresh
        source: "/data/:kind(material|weapon|artifact|character)-atlas.json",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600, stale-while-revalidate=86400" }],
      },
      {
        // Icons, avatars, background, samples and the OCR engine (artifact
        // panels) keep their names when rebuilt: 1-year browser/CDN cache with
        // background revalidation.
        source: "/:dir(images|icons|samples|ocr)/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/data/materials.json",
        destination: "/api/materials",
      },
      {
        // Root-level IndexNow key file (<key>.txt) required to authorize all site URLs
        source: "/:key([A-Za-z0-9-]{8,128}).txt",
        destination: "/api/indexnow-key?key=:key",
      },
    ];
  },
};

export default nextConfig;
