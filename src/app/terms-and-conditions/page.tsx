import type { Metadata } from "next";
import { TermsAndConditionsPage } from "@/features/legal/terms-and-conditions-page";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms & Conditions Draft",
  description:
    "Draft SpiffyTool terms covering access, acceptable use, user responsibilities, tool results, and service limitations.",
  alternates: { canonical: "/terms-and-conditions" },
  robots: { index: false, follow: false },
  openGraph: {
    siteName: siteConfig.name,
    title: "Terms & Conditions Draft — SpiffyTool",
    description:
      "Draft terms for SpiffyTool pending legal and operational confirmation.",
    url: "/terms-and-conditions",
    type: "website",
    images: [siteConfig.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms & Conditions Draft — SpiffyTool",
    description:
      "Draft terms for SpiffyTool pending legal and operational confirmation.",
    images: [siteConfig.socialImage],
  },
};

export default function Page() {
  return <TermsAndConditionsPage />;
}
