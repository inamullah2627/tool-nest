import { articles } from "../../data/articles";
import { liveTools } from "../../data/tools";

export function getToolGuides(toolSlug: string) {
  const tool = liveTools.find((item) => item.slug === toolSlug);
  if (!tool) return [];
  return articles.filter(
    (article) =>
      article.status === "published" &&
      article.content?.length &&
      article.relatedToolIds.includes(tool.id),
  );
}
