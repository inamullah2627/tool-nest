import type { Metadata } from "next";
import { AboutPage } from "@/features/about/about-page";
import { siteConfig } from "@/config/site";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl, buildBreadcrumbSchema } from "@/lib/seo/structured-data";

const path = siteConfig.routes.about;
const heading = `About ${siteConfig.name}`;
const title = `${heading} – Our Mission & Online Tools`;
const description =
  "Learn about SpiffyTool, our mission to simplify everyday digital tasks, and our collection of free browser-based tools and practical guides.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  openGraph: {
    siteName: siteConfig.name,
    title,
    description,
    url: path,
    type: "website",
    images: [siteConfig.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [siteConfig.socialImage],
  },
};

export default function Page() {
  const url = absoluteUrl(path);

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "About", path },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          "@id": `${url}#webpage`,
          url,
          name: heading,
          description,
          isPartOf: { "@id": `${absoluteUrl("/")}#website` },
          about: { "@id": `${absoluteUrl("/")}#organization` },
        }}
      />
      <AboutPage />
    </>
  );
}
