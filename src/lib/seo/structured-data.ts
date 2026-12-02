import { siteConfig } from "../../config/site";
import type { Tool } from "../../types/tool";

export type BreadcrumbItem = {
  name: string;
  path: string;
};

export function getSiteUrl() {
  return siteConfig.url ?? "https://toolnest.example";
}

export function absoluteUrl(path: string) {
  return new URL(path, `${getSiteUrl()}/`).toString();
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

const applicationCategory: Record<Tool["category"], string> = {
  developer: "DeveloperApplication",
  text: "UtilitiesApplication",
  seo: "BusinessApplication",
  image: "DesignApplication",
  pdf: "UtilitiesApplication",
  calculators: "UtilitiesApplication",
};

export function buildWebApplicationSchema(tool: Tool) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${absoluteUrl(`/tools/${tool.slug}`)}#application`,
    name: tool.name,
    description: tool.seo.description,
    url: absoluteUrl(`/tools/${tool.slug}`),
    applicationCategory: applicationCategory[tool.category],
    operatingSystem: "Any",
    browserRequirements: "Requires a modern web browser with JavaScript enabled.",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: 0,
    },
    provider: {
      "@id": `${getSiteUrl()}/#organization`,
    },
  };
}

export function buildFaqPageSchema(
  faqs: ReadonlyArray<readonly [string, string]>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: {
        "@type": "Answer",
        text: answer,
      },
    })),
  };
}
