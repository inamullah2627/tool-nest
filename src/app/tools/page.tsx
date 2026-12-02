import type { Metadata } from "next";
import { ReactToolsPage } from "@/features/tools-directory/react-tools-page";
import { categories } from "@/data/tools";
import { siteConfig } from "@/config/site";
import { JsonLd } from "@/components/seo/json-ld";
import { buildBreadcrumbSchema } from "@/lib/seo/structured-data";
import type { CategoryId } from "@/types/tool";

export const metadata: Metadata = {
  title: "All Tools",
  description:
    "Browse free online developer, text and SEO tools in the ToolNest directory.",
  alternates: { canonical: "/tools" },
  openGraph: {
    type: "website",
    title: "All Tools",
    description:
      "Browse free online developer, text and SEO tools in the ToolNest directory.",
    url: "/tools",
    images: [siteConfig.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "All Tools",
    description:
      "Browse free online developer, text and SEO tools in the ToolNest directory.",
    images: [siteConfig.socialImage],
  },
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ToolsPage({ searchParams }: Props) {
  const params = await searchParams;
  const requestedCategory = first(params.category);
  const category = categories.some((item) => item.id === requestedCategory)
    ? (requestedCategory as CategoryId)
    : "all";

  return (
    <>
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "All Tools", path: "/tools" },
        ])}
      />
      <ReactToolsPage
        initialQuery={first(params.q) ?? ""}
        initialCategory={category}
        initialAvailability={
          first(params.availability) === "soon" ? "soon" : "now"
        }
      />
    </>
  );
}
