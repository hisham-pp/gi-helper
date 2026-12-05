import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import { GlassToaster } from "@/components/ui/GlassToaster";
import { BackgroundEffects } from "@/components/BackgroundEffects";
import { buildVerificationMetadata, OG_IMAGE, SITE } from "@/lib/seo";
import { ServiceWorkerRegistration } from "@/components/pwa/ServiceWorkerRegistration";
import { ThemeColorMeta } from "@/components/ThemeColorMeta";
import { PwaContextMenu } from "@/components/pwa/PwaContextMenu";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics as PulseAnalytics } from "pulse-analytics-sdk";

/**
 * Site-wide SEO defaults. Pages set their own title, description and canonical;
 * the Open Graph image comes from app/opengraph-image.tsx.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.title} | ${SITE.name}`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [...SITE.keywords],
  category: "games",
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: SITE.locale,
    title: `${SITE.title} | ${SITE.name}`,
    description: SITE.description,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.title} | ${SITE.name}`,
    description: SITE.description,
    images: [OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: buildVerificationMetadata(),
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: SITE.name,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: SITE.themeColor },
    { media: "(prefers-color-scheme: light)", color: SITE.themeColorLight },
  ],
  colorScheme: "dark light",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ThemeColorMeta />
          <Analytics />
          <PulseAnalytics
            appId="gi-helper"
            endpoint={
              process.env.NEXT_PUBLIC_PULSE_ANALYTICS_ENDPOINT ||
              "https://pulse-analytics-sand.vercel.app/api/collect"
            }
          />
          <SpeedInsights />
          <ServiceWorkerRegistration />
          <BackgroundEffects />
          {children}
          <GlassToaster />
          <PwaContextMenu />
        </ThemeProvider>
      </body>
    </html>
  );
}
