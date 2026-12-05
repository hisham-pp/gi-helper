import type { Metadata } from "next";
import { SITE } from "./site";

/**
 * Absolute URL for the generated OG image.
 *
 * Using an absolute URL (rather than the bare "/opengraph-image" path) ensures
 * social scrapers — Twitter/X, Discord, Slack — that do not honour Next.js's
 * `metadataBase` convention still resolve the image correctly.
 */
export const OG_IMAGE = {
  url: `${SITE.url}/opengraph-image`,
  width: 1200,
  height: 630,
  alt: SITE.ogImageAlt,
};

interface PageSeo {
  /** Page title without the site name; the layout template appends it. */
  title: string;
  description: string;
  /**
   * Canonical path, e.g. "/db/materials".
   * Stored as an absolute URL so crawlers and social scrapers that don't
   * read `metadataBase` still resolve the canonical correctly.
   */
  path: string;
  /** Use the title exactly as given (skip the "| GI Helper" template). */
  absoluteTitle?: boolean;
}

/**
 * Builds Next.js `verification` metadata for Google, Bing, Yandex, Naver, Baidu,
 * and Pinterest from environment variables, omitting any unset providers.
 */
export function buildVerificationMetadata(): Metadata["verification"] {
  const other: Record<string, string> = {};
  const bing = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();
  const naver = process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION?.trim();
  const baidu = process.env.NEXT_PUBLIC_BAIDU_SITE_VERIFICATION?.trim();
  const pinterest = process.env.NEXT_PUBLIC_PINTEREST_SITE_VERIFICATION?.trim();

  if (bing) other["msvalidate.01"] = bing;
  if (naver) other["naver-site-verification"] = naver;
  if (baidu) other["baidu-site-verification"] = baidu;
  if (pinterest) other["p:domain_verify"] = pinterest;

  const google = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  const yandex = process.env.NEXT_PUBLIC_YANDEX_SITE_VERIFICATION?.trim();

  return {
    ...(google ? { google } : {}),
    ...(yandex ? { yandex } : {}),
    ...(Object.keys(other).length > 0 ? { other } : {}),
  };
}

/**
 * Full metadata for an indexable page.
 * Next.js replaces (rather than merges) a parent's `openGraph` and `twitter`
 * objects when a page defines its own, so each page gets the complete set here,
 * including the share image.
 */
export function pageMetadata({ title, description, path, absoluteTitle }: PageSeo): Metadata {
  const canonicalUrl = `${SITE.url}${path}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      locale: SITE.locale,
      url: canonicalUrl,
      title,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}
