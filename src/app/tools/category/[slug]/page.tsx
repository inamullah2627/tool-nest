import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categories, categoryMap } from "@/data/tools";
import { siteConfig } from "@/config/site";
import { CategoryPage } from "@/features/category/category-page";
import { categoryConfigs } from "@/features/category/category-config";
import type { CategoryId } from "@/types/tool";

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
  const description = categoryConfigs[slug as CategoryId].lead;
  return {
    title,
    description,
    robots: comingSoon ? { index: false, follow: true } : undefined,
    alternates: { canonical: `/tools/category/${slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/tools/category/${slug}`,
      images: [siteConfig.socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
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
  return <CategoryPage slug={slug as CategoryId} />;
}
