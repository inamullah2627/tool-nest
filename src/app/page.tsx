import type { Metadata } from "next";
import { ReactHomePage } from "@/features/home/react-home-page";
import { HomeGuides } from "@/features/home/home-guides";
import { siteConfig } from "@/config/site";
import { JsonLd } from "@/components/seo/json-ld";

const title = "Free Online Tools for Everyday Tasks";
const socialTitle = `${title} — ${siteConfig.name}`;
const description =
  "Use free online tools to format code, edit text, generate SEO tags, compress images, merge PDFs and calculate date differences. No signup required.";

export const metadata: Metadata = {
  title: { absolute: socialTitle },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: socialTitle,
    description,
    url: "/",
    images: [siteConfig.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: socialTitle,
    description,
    images: [siteConfig.socialImage],
  },
};

export default function HomePage() {
  const baseUrl = siteConfig.url;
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
      <ReactHomePage guides={<HomeGuides />} />
    </>
  );
}
