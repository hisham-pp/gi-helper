import { serializeJsonLd } from "@/lib/seo";

/** Renders a schema.org JSON-LD script block safely in server components. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
