import type { Metadata } from "next";
import { WeaponList } from "@/components/database/WeaponList";
import weapons from "@/data/weapons.json";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, pageMetadata, SITE } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "All Genshin Impact Weapons",
  description: `Browse all ${weapons.length} Genshin Impact weapons with their base ATK and substat at max level and their passive, by type and rarity.`,
  path: "/db/weapons",
});

export default function WeaponsPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "All Genshin Impact Weapons",
        description: metadata.description,
        url: `${SITE.url}/db/weapons`,
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Materials Database", path: "/db/materials" },
        { name: "Weapons", path: "/db/weapons" },
      ]),
    ],
  };
  return (
    <>
      <JsonLd data={jsonLd} />
      <WeaponList />
    </>
  );
}
