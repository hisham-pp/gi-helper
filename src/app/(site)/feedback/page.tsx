import { FeedbackBoard } from "@/components/feedback/FeedbackBoard";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, pageMetadata, SITE } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Feedback & Bug Reports",
  description:
    "What travelers think of GI Helper, the Genshin Impact inventory scanner. Share your feedback, report a bug or suggest an idea.",
  path: "/feedback",
});

/**
 * Static shell, so navigating here is instant (no database round trip before
 * the page shows); FeedbackBoard loads the posts in the browser.
 */
export default function FeedbackPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: "GI Helper Feedback",
        description: metadata.description,
        url: `${SITE.url}/feedback`,
      },
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Feedback", path: "/feedback" },
      ]),
    ],
  };
  return (
    <>
      <JsonLd data={jsonLd} />
      <FeedbackBoard />
    </>
  );
}
