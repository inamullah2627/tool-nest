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

const implementedTools = tools.filter(
  (tool) => tool.implementationStatus === "operational",
);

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
    title: tool.seo.title,
    description: tool.seo.description,
    alternates: { canonical: `/tools/${tool.slug}` },
    openGraph: {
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
  if (slug === "json-formatter") return <JsonFormatterPage />;
  if (slug === "html-formatter") return <HtmlFormatterPage />;
  if (slug === "word-counter") return <WordCounterPage />;
  if (slug === "case-converter") return <CaseConverterPage />;
  if (slug === "css-minifier") return <CssMinifierPage />;
  if (slug === "remove-duplicate-lines") return <DuplicateLinesPage />;
  if (slug === "meta-tag-generator") return <MetaTagGeneratorPage />;
  if (slug === "url-slug-generator") return <UrlSlugGeneratorPage />;
  if (slug === "open-graph-generator") return <OpenGraphGeneratorPage />;
  if (slug === "text-cleaner") return <TextCleanerPage />;
  if (slug === "date-difference-calculator")
    return <DateDifferenceCalculatorPage />;
  if (slug === "image-compressor") return <ImageCompressorPage />;
  if (slug === "pdf-merger") return <PdfMergerPage />;
  notFound();
}
