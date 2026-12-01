import { SITE } from "./site";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

/** Safe JSON-LD stringification (escapes `<` so it cannot close the script tag). */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** Builds a schema.org `BreadcrumbList` node for Google Search enhancements. */
export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path === "/" ? SITE.url : `${SITE.url}${item.path}`,
    })),
  };
}

export const PUBLISHER_ORG = {
  "@type": "Organization",
  name: SITE.name,
  url: SITE.url,
  logo: {
    "@type": "ImageObject",
    url: `${SITE.url}/icons/icon-192.png`,
  },
} as const;
