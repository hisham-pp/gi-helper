import type { Metadata } from "next";
import { ArtifactSetList } from "@/components/database/ArtifactSetList";
import artifactSets from "@/data/artifact-sets.json";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, pageMetadata, SITE } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "All Genshin Impact Artifact Sets",
  description: `Browse all ${artifactSets.length} Genshin Impact artifact sets with their pieces and 2-piece and 4-piece bonuses.`,
  path: "/db/artifacts",
});

export default function ArtifactsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "All Genshin Impact Artifact Sets",
        description: metadata.description,
        url: `${SITE.url}/db/artifacts`,
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Materials Database", path: "/db/materials" },
        { name: "Artifact Sets", path: "/db/artifacts" },
      ]),
    ],
  };
  return (
    <>
      <JsonLd data={jsonLd} />
      <ArtifactSetList />
    </>
  );
}
