import type { Metadata } from "next";
import { ReactHomePage } from "@/features/home/react-home-page";
import { siteConfig } from "@/config/site";
import { JsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const baseUrl = siteConfig.url ?? "https://toolnest.example";
  const organizationId = `${baseUrl}/#organization`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: siteConfig.name,
        url: baseUrl,
        description: siteConfig.description,
      },
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        name: siteConfig.name,
        url: baseUrl,
        description: siteConfig.description,
        publisher: { "@id": organizationId },
        inLanguage: "en",
      },
    ],
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <ReactHomePage />
    </>
  );
}
