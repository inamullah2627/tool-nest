import type { Metadata } from "next";
import { DisclaimerPage } from "@/features/legal/disclaimer-page";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Disclaimer Draft",
  description:
    "Draft ToolNest disclaimer covering verified tool limitations and content disclosures pending legal review.",
  alternates: { canonical: "/disclaimer" },
  robots: { index: false, follow: false },
  openGraph: {
    title: "Disclaimer Draft — ToolNest",
    description:
      "Draft limitations and disclosures for ToolNest tools and content.",
    url: "/disclaimer",
    type: "website",
    images: [siteConfig.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Disclaimer Draft — ToolNest",
    description:
      "Draft limitations and disclosures for ToolNest tools and content.",
    images: [siteConfig.socialImage],
  },
};

export default function Page() {
  return <DisclaimerPage />;
}
