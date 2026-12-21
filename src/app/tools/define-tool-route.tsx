import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { siteConfig } from "@/config/site";
import { JsonLd } from "@/components/seo/json-ld";
import { categoryMap, tools } from "@/data/tools";
import {
  buildBreadcrumbSchema,
  buildWebApplicationSchema,
} from "@/lib/seo/structured-data";

export function defineToolRoute(slug: string, ToolPage: ComponentType) {
  const tool = tools.find(
    (item) => item.slug === slug && item.implementationStatus === "operational",
  );

  function generateMetadata(): Metadata {
    if (!tool) return {};
    return {
      title:
        slug === "image-compressor" || slug === "jpg-to-pdf"
          ? { absolute: tool.seo.title }
          : tool.seo.title,
      description: tool.seo.description,
      alternates: { canonical: `/tools/${tool.slug}` },
      openGraph: {
        siteName: siteConfig.name,
        type: "website",
        title: tool.seo.title,
        description: tool.seo.description,
        url: `/tools/${tool.slug}`,
        images: [siteConfig.socialImage],
      },
      twitter: {
        card: "summary_large_image",
        title: tool.seo.title,
        description: tool.seo.description,
        images: [siteConfig.socialImage],
      },
    };
  }

  function Page() {
    if (!tool) notFound();

    const category = categoryMap[tool.category];
    return (
      <>
        <JsonLd
          data={buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "All Tools", path: "/tools" },
            {
              name: category.name,
              path: `/tools/category/${category.id}`,
            },
            { name: tool.name, path: `/tools/${tool.slug}` },
          ])}
        />
        <JsonLd data={buildWebApplicationSchema(tool)} />
        <ToolPage />
      </>
    );
  }

  return { generateMetadata, Page };
}
