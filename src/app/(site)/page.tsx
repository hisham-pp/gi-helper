import type { Metadata } from "next";
import { Scanner } from "@/components/scanner/Scanner";
import { HomeSeoContent, SEO_FAQS } from "@/components/home/HomeSeoContent";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata, PUBLISHER_ORG, SITE } from "@/lib/seo";
import { getLatestVersion } from "@/lib/versions";

export const metadata: Metadata = pageMetadata({
  title: `${SITE.title} | ${SITE.name}`,
  absoluteTitle: true,
  description: SITE.description,
  path: "/",
});

const latestVersion = getLatestVersion()?.version;

/** Structured data so search engines understand the web app, keywords, and FAQs. */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: "GI Helper – Genshin Inventory Scanner",
      alternateName: [
        "Genshin Inventory Scanner",
        "Genshin Web Based Inventory Scanner",
        "GI Helper",
        "Genshin Kamera Web Alternative",
      ],
      description: SITE.description,
      inLanguage: "en",
      publisher: PUBLISHER_ORG,
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE.url}/#app`,
      name: "Genshin Inventory Scanner (GI Helper)",
      alternateName: [
        "Genshin Web Based Inventory Scanner",
        "Genshin Kamera Web Alternative",
        "GI Helper",
      ],
      url: SITE.url,
      description: SITE.description,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      ...(latestVersion ? { softwareVersion: latestVersion } : {}),
      screenshot: `${SITE.url}/opengraph-image`,
      browserRequirements: "Requires JavaScript and modern browser with WebAssembly / Web Workers",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: [
        "100% Web-based Genshin Impact inventory scanner requiring no software downloads",
        "Lightweight online alternative to desktop scanners like Inventory Kamera and Amenoma",
        "Client-side private scanning using Web Workers; screenshots and recordings never leave your device",
        "Scans Character Development Items, Materials, Weapons, Artifacts, and Character rosters",
        "Video screen recording scanner with automatic scroll detection and frame stitching",
        "Direct export to GOOD (Genshin Open Object Description) format for Genshin Optimizer",
        "Optional AI Vision scanning with Gemini, OpenAI, Claude, or Grok",
      ],
      about: { "@type": "VideoGame", name: "Genshin Impact" },
      isPartOf: { "@id": `${SITE.url}/#website` },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE.url}/#faq`,
      mainEntity: SEO_FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answerText,
        },
      })),
    },
  ],
};

export default function ScannerPage() {
  return (
    <div className="flex w-full flex-1 flex-col px-4 sm:px-6 md:px-8">
      <JsonLd data={jsonLd} />
      {/* Main Scanner Container. */}
      <main className="flex w-full flex-1 flex-col items-center justify-start pb-6">
        <Scanner />
        <HomeSeoContent />
      </main>
    </div>
  );
}
