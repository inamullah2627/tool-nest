import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import { siteConfig, siteEnvironment } from "@/config/site";
import { isAnalyticsEligible, analyticsOrigin } from "@/config/analytics";
import { AnalyticsProvider } from "@/features/analytics/analytics-provider";
import { analyticsRoutes } from "@/lib/analytics/routes";
import "./globals.css";
import "./reference.css";
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});
export const metadata: Metadata = {
  robots:
    siteEnvironment.mode === "preview"
      ? { index: false, follow: true }
      : undefined,
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    url: "/",
    images: [siteConfig.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [siteConfig.socialImage],
  },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const analyticsEnabled = process.env.NEXT_PUBLIC_ANALYTICS_ENABLED;
  const eligibleBuild = isAnalyticsEligible(
    siteEnvironment.mode,
    analyticsEnabled,
    analyticsOrigin,
  );
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jakarta.variable} ${mono.variable}`}
    >
      <body>
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <AppProviders>
          {eligibleBuild ? (
            <AnalyticsProvider
              mode={siteEnvironment.mode}
              enabled={analyticsEnabled}
              catalog={analyticsRoutes()}
            >
              {children}
            </AnalyticsProvider>
          ) : (
            children
          )}
        </AppProviders>
      </body>
    </html>
  );
}
