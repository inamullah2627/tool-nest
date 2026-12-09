import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categories, categoryMap, tools } from "@/data/tools";
import { siteConfig } from "@/config/site";
import { CategoryPage } from "@/features/category/category-page";
import { categoryConfigs } from "@/features/category/category-config";
import type { CategoryId } from "@/types/tool";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl, buildBreadcrumbSchema } from "@/lib/seo/structured-data";

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map(({ id }) => ({ slug: id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!(slug in categoryConfigs)) return {};
  const category = categoryMap[slug as CategoryId];
  const comingSoon = !category.active;
  const title = `${category.name} — Free Online Utilities`;
  const config = categoryConfigs[slug as CategoryId];
  const socialTitle = config.seo?.socialTitle ?? config.seo?.title ?? title;
  const description = config.seo?.description ?? config.lead;
  return {
    title: config.seo ? { absolute: config.seo.title } : title,
    description,
    ...(comingSoon && { robots: { index: false, follow: true } }),
    alternates: { canonical: `/tools/category/${slug}` },
    openGraph: {
      type: "website",
      title: socialTitle,
      ...(config.seo && { siteName: siteConfig.name }),
      description,
      url: `/tools/category/${slug}`,
      images: [siteConfig.socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [siteConfig.socialImage],
    },
  };
}

export default async function ToolCategoryRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!(slug in categoryConfigs)) notFound();
  const category = categoryMap[slug as CategoryId];
  const config = categoryConfigs[category.id];
  const categoryUrl = absoluteUrl(`/tools/category/${category.id}`);
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "All Tools", path: "/tools" },
          { name: category.name, path: `/tools/category/${slug}` },
        ])}
      />
      {category.id === "pdf" && !config.comingSoon && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            url: categoryUrl,
            name: config.heading,
            description: config.seo?.description ?? config.lead,
            isPartOf: { "@id": absoluteUrl("/#website") },
            mainEntity: {
              "@type": "ItemList",
              itemListElement: tools
                .filter(
                  (tool) =>
                    tool.category === category.id &&
                    tool.implementationStatus === "operational",
                )
                .map((tool, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: tool.name,
                  url: absoluteUrl(`/tools/${tool.slug}`),
                })),
            },
          }}
        />
      )}
      <CategoryPage slug={slug as CategoryId} />
    </>
  );
}
