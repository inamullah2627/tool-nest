import type { Metadata } from "next";
import { AboutPage } from "@/features/about/about-page";
import { siteConfig } from "@/config/site";
import { JsonLd } from "@/components/seo/json-ld";
import { buildBreadcrumbSchema } from "@/lib/seo/structured-data";

export const metadata: Metadata = {
  title: "About ToolNest",
  description:
    "Learn why ToolNest brings practical browser-based tools together in one simple, accessible and privacy-conscious workspace.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About ToolNest",
    description:
      "Discover ToolNest's mission to make everyday digital tools simple, accessible and convenient.",
    url: "/about",
    type: "website",
    images: [siteConfig.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "About ToolNest",
    description:
      "Discover ToolNest's mission to make everyday digital tools simple, accessible and convenient.",
    images: [siteConfig.socialImage],
  },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />
      <AboutPage />
    </>
  );
}
