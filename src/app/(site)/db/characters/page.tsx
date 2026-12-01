import type { Metadata } from "next";
import { CharacterList } from "@/components/database/CharacterList";
import characters from "@/data/characters.json";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, pageMetadata, SITE } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "All Genshin Impact Characters",
  description: `Browse all ${characters.length} playable Genshin Impact characters by element, weapon, region and rarity.`,
  path: "/db/characters",
});

export default function CharactersPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "All Genshin Impact Characters",
        description: metadata.description,
        url: `${SITE.url}/db/characters`,
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Materials Database", path: "/db/materials" },
        { name: "Characters", path: "/db/characters" },
      ]),
    ],
  };
  return (
    <>
      <JsonLd data={jsonLd} />
      <CharacterList />
    </>
  );
}
