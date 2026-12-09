import type { Metadata } from "next";
import { ReactToolsPage } from "@/features/tools-directory/react-tools-page";
import { siteConfig } from "@/config/site";
import { JsonLd } from "@/components/seo/json-ld";
import { buildBreadcrumbSchema } from "@/lib/seo/structured-data";

const title = `Online Tools Directory – Browse All Tools — ${siteConfig.name}`;
const description =
  "Browse the SpiffyTool online tools directory. Search and filter developer, text, SEO, image, PDF and calculator tools. Save favorites for quick access.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/tools" },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title,
    description,
    url: "/tools",
    images: [siteConfig.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [siteConfig.socialImage],
  },
};

export default function ToolsPage() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "All Tools", path: "/tools" },
        ])}
      />
      <ReactToolsPage />
    </>
  );
}
