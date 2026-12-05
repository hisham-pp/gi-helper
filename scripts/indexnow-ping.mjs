#!/usr/bin/env node
/**
 * Submits all URLs from sitemap.xml to IndexNow-compatible search engines
 * (IndexNow Hub, Bing, Yandex, Naver, Seznam) and optionally Baidu Link Submit.
 *
 * Usage:
 *   INDEXNOW_KEY=<your-key> pnpm indexnow:ping
 *   INDEXNOW_KEY=<your-key> BAIDU_PUSH_TOKEN=<token> pnpm indexnow:ping
 *   INDEXNOW_KEY=<your-key> NEXT_PUBLIC_SITE_URL=https://gi-helper.vercel.app pnpm indexnow:ping
 */

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://gi-helper.vercel.app").replace(
  /\/+$/,
  "",
);
const indexNowKey = process.env.INDEXNOW_KEY?.trim();
const baiduToken = process.env.BAIDU_PUSH_TOKEN?.trim();

if (!indexNowKey && !baiduToken) {
  console.error("Error: Set INDEXNOW_KEY and/or BAIDU_PUSH_TOKEN environment variable.");
  process.exit(1);
}

const host = new URL(siteUrl).host;
const sitemapUrl = `${siteUrl}/sitemap.xml`;
const keyLocation = `${siteUrl}/${indexNowKey}.txt`;

const INDEXNOW_ENDPOINTS = [
  { name: "IndexNow Hub", url: "https://api.indexnow.org/indexnow" },
  { name: "Bing", url: "https://www.bing.com/indexnow" },
  { name: "Yandex", url: "https://yandex.com/indexnow" },
  { name: "Naver", url: "https://searchadvisor.naver.com/indexnow" },
  { name: "Seznam", url: "https://search.seznam.cz/indexnow" },
];

async function fetchSitemapUrls() {
  const sitemapRes = await fetch(sitemapUrl);
  if (!sitemapRes.ok) {
    throw new Error(`Failed to fetch ${sitemapUrl}: ${sitemapRes.status} ${sitemapRes.statusText}`);
  }
  const xml = await sitemapRes.text();
  const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim()).filter(Boolean);
  if (urlList.length === 0) {
    throw new Error(`No <loc> URLs found in ${sitemapUrl}`);
  }
  return urlList;
}

async function submitIndexNow(urlList) {
  const payload = { host, key: indexNowKey, keyLocation, urlList };
  const results = await Promise.allSettled(
    INDEXNOW_ENDPOINTS.map(async ({ name, url }) => {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.text();
        throw new Error(`${name} (${res.status}): ${body}`);
      }
      console.log(`[${name}] Submitted ${urlList.length} URLs (HTTP ${res.status}).`);
    }),
  );

  const failures = results.filter((r) => r.status === "rejected");
  for (const f of failures) {
    console.warn(`Warning: ${f.reason.message}`);
  }
  if (failures.length === INDEXNOW_ENDPOINTS.length) {
    throw new Error("All IndexNow endpoints failed.");
  }
}

async function submitBaidu(urlList) {
  const endpoint = `http://data.zz.baidu.com/urls?site=${encodeURIComponent(siteUrl)}&token=${encodeURIComponent(baiduToken)}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain; charset=utf-8" },
    body: urlList.join("\n"),
  });
  const body = await res.text();
  if (!res.ok) {
    throw new Error(`Baidu (${res.status}): ${body}`);
  }
  console.log(`[Baidu] Submitted ${urlList.length} URLs: ${body}`);
}

async function main() {
  const urlList = await fetchSitemapUrls();
  if (indexNowKey) {
    await submitIndexNow(urlList);
  }
  if (baiduToken) {
    await submitBaidu(urlList);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
