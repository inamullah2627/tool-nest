import type { Metadata } from "next";
import { DisclaimerPage } from "@/features/legal/disclaimer-page";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Disclaimer Draft",
  description:
    "Draft SpiffyTool disclaimer covering tool accuracy, image and PDF processing, date calculations, and published guides.",
  alternates: { canonical: "/disclaimer" },
  robots: { index: false, follow: false },
  openGraph: {
    siteName: siteConfig.name,
    title: "Disclaimer Draft — SpiffyTool",
    description:
      "Draft limitations and disclosures for SpiffyTool tools and content.",
    url: "/disclaimer",
    type: "website",
    images: [siteConfig.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Disclaimer Draft — SpiffyTool",
    description:
      "Draft limitations and disclosures for SpiffyTool tools and content.",
    images: [siteConfig.socialImage],
  },
};

export default function Page() {
  return <DisclaimerPage />;
}
