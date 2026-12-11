import type { Metadata } from "next";
import { PrivacyPolicyPage } from "@/features/legal/privacy-policy-page";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy Draft",
  description:
    "Draft SpiffyTool privacy disclosures on browser-based tool processing, local storage, site search, and contact availability.",
  alternates: { canonical: "/privacy-policy" },
  robots: { index: false, follow: false },
  openGraph: {
    siteName: siteConfig.name,
    title: "Privacy Policy Draft — SpiffyTool",
    description:
      "Draft privacy disclosures pending legal and production-infrastructure review.",
    url: "/privacy-policy",
    type: "website",
    images: [siteConfig.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy Draft — SpiffyTool",
    description:
      "Draft privacy disclosures pending legal and production-infrastructure review.",
    images: [siteConfig.socialImage],
  },
};

export default function Page() {
  return <PrivacyPolicyPage />;
}
