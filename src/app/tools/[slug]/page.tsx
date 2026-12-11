import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { tools } from "@/data/tools";
import { siteConfig } from "@/config/site";
import { JsonFormatterPage } from "@/features/json-formatter/json-formatter-page";
import { HtmlFormatterPage } from "@/features/html-formatter/html-formatter-page";
import { MetaTagGeneratorPage } from "@/features/meta-tag-generator/meta-tag-generator-page";
import { WordCounterPage } from "@/features/word-counter/word-counter-page";
import { CaseConverterPage } from "@/features/case-converter/case-converter-page";
import { CssMinifierPage } from "@/features/css-minifier/css-minifier-page";
import { DuplicateLinesPage } from "@/features/duplicate-lines/duplicate-lines-page";
import { UrlSlugGeneratorPage } from "@/features/url-slug-generator/url-slug-generator-page";
import { OpenGraphGeneratorPage } from "@/features/open-graph-generator/open-graph-generator-page";
import { TextCleanerPage } from "@/features/text-cleaner/text-cleaner-page";
import { DateDifferenceCalculatorPage } from "@/features/date-difference-calculator/date-difference-page";
import { ImageCompressorPage } from "@/features/image-compressor/image-compressor-page";
import { PdfMergerPage } from "@/features/pdf-merger/pdf-merger-page";
import { JsonLd } from "@/components/seo/json-ld";
import { categoryMap } from "@/data/tools";
import {
  buildBreadcrumbSchema,
  buildWebApplicationSchema,
} from "@/lib/seo/structured-data";

const implementedTools = tools.filter(
  (tool) => tool.implementationStatus === "operational",
);

export const dynamicParams = false;

export function generateStaticParams() {
  return implementedTools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = implementedTools.find((item) => item.slug === slug);
  if (!tool) return {};
  return {
    title:
      slug === "image-compressor"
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

export default async function ToolRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tool = implementedTools.find((item) => item.slug === slug);
  if (!tool) notFound();

  let content: React.ReactNode = null;
  if (slug === "json-formatter") content = <JsonFormatterPage />;
  else if (slug === "html-formatter") content = <HtmlFormatterPage />;
  else if (slug === "word-counter") content = <WordCounterPage />;
  else if (slug === "case-converter") content = <CaseConverterPage />;
  else if (slug === "css-minifier") content = <CssMinifierPage />;
  else if (slug === "remove-duplicate-lines") content = <DuplicateLinesPage />;
  else if (slug === "meta-tag-generator") content = <MetaTagGeneratorPage />;
  else if (slug === "url-slug-generator") content = <UrlSlugGeneratorPage />;
  else if (slug === "open-graph-generator")
    content = <OpenGraphGeneratorPage />;
  else if (slug === "text-cleaner") content = <TextCleanerPage />;
  if (slug === "date-difference-calculator")
    content = <DateDifferenceCalculatorPage />;
  else if (slug === "image-compressor") content = <ImageCompressorPage />;
  else if (slug === "pdf-merger") content = <PdfMergerPage />;
  if (!content) notFound();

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
      {content}
    </>
  );
}
