import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { articles } from "@/data/articles";
import { categories, tools } from "@/data/tools";
import {
  indexLegalDocuments,
  legalDocuments,
} from "@/config/legal-publication";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url;
  const publishedArticles = articles.filter(
    (article) => article.status === "published" && article.content?.length,
  );
  const latestArticleDate = publishedArticles
    .map((article) => article.updatedAt ?? article.publishedAt)
    .sort()
    .at(-1);
  const paths = [
    "",
    "/about",
    "/contact",
    "/tools",
    ...categories
      .filter((category) => category.active)
      .map((category) => `/tools/category/${category.id}`),
    ...tools
      .filter((tool) => tool.implementationStatus === "operational")
      .map((tool) => `/tools/${tool.slug}`),
    ...(publishedArticles.length ? ["/blog"] : []),
    ...(indexLegalDocuments ? Object.keys(legalDocuments) : []),
  ];
  return [
    ...paths.map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: path === "/blog" ? latestArticleDate : undefined,
      changeFrequency: path === "" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "" ? 1 : path === "/tools" ? 0.9 : 0.8,
    })),
    ...publishedArticles.map((article) => ({
      url: `${baseUrl}/blog/${article.slug}`,
      lastModified: article.updatedAt ?? article.publishedAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
