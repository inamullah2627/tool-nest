import type { Metadata } from "next";
import { articles } from "@/data/articles";
import { siteConfig, siteEnvironment } from "@/config/site";
import { JsonLd } from "@/components/seo/json-ld";
import { buildBreadcrumbSchema } from "@/lib/seo/structured-data";
import { BlogPage } from "@/features/blog/blog-page";

const hasPublishedArticles = articles.some(
  (article) => article.status === "published" && article.content?.length,
);

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Read practical SpiffyTool guides about browser-based tools, writing, development, productivity, and SEO.",
  alternates: { canonical: "/blog" },
  openGraph: {
    siteName: siteConfig.name,
    type: "website",
    title: "SpiffyTool Blog",
    description:
      "Read practical SpiffyTool guides about browser-based tools, writing, development, productivity, and SEO.",
    url: "/blog",
    images: [siteConfig.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "SpiffyTool Blog",
    description:
      "Read practical SpiffyTool guides about browser-based tools, writing, development, productivity, and SEO.",
    images: [siteConfig.socialImage],
  },
  robots: hasPublishedArticles
    ? { index: siteEnvironment.mode !== "preview", follow: true }
    : { index: false, follow: false },
};

export default function BlogRoute() {
  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ])}
      />
      <BlogPage />
    </>
  );
}
