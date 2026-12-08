import type { Metadata } from "next";
import { ReactToolsPage } from "@/features/tools-directory/react-tools-page";
import { readDirectoryQuery } from "@/features/tools-directory/directory-query";
import { siteConfig } from "@/config/site";
import { JsonLd } from "@/components/seo/json-ld";
import { buildBreadcrumbSchema } from "@/lib/seo/structured-data";

const title = `Online Tools Directory – Browse All Tools — ${siteConfig.name}`;
const description =
  "Browse the ToolNest online tools directory. Search and filter developer, text, SEO, image, PDF and calculator tools. Save favorites for quick access.";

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

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ToolsPage({ searchParams }: Props) {
  const params = await searchParams;
  const initialFilters = readDirectoryQuery((key) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  });

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "All Tools", path: "/tools" },
        ])}
      />
      <ReactToolsPage
        key={JSON.stringify(initialFilters)}
        initialFilters={initialFilters}
      />
    </>
  );
}
