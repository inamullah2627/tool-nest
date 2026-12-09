import { siteConfig } from "@/config/site";
import { articles } from "@/data/articles";
import { categories, tools } from "@/data/tools";

export const dynamic = "force-static";

function link(name: string, path: string, description?: string) {
  const url = new URL(path, siteConfig.url);
  return `- [${name}](${url})${description ? `: ${description}` : ""}`;
}

export function GET() {
  const publishedArticles = articles.filter(
    (article) => article.status === "published" && article.content?.length,
  );
  const lines = [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description}`,
    "",
    "## Main pages",
    "",
    link("Tool catalog", siteConfig.routes.tools, "Browse tools by category."),
    link("About SpiffyTool", siteConfig.routes.about),
    "",
    "## Tool categories",
    "",
    ...categories
      .filter((category) => category.active)
      .map((category) =>
        link(category.name, `/tools/category/${category.id}`, category.description),
      ),
    "",
    "## Available tools",
    "",
    ...tools
      .filter((tool) => tool.implementationStatus === "operational")
      .map((tool) => link(tool.name, `/tools/${tool.slug}`, tool.shortDescription)),
    "",
    "## Optional",
    "",
    ...(publishedArticles.length ? [link("Blog", siteConfig.routes.blog)] : []),
    link("Contact", siteConfig.routes.contact),
    link("Privacy policy", siteConfig.routes.privacyPolicy),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
