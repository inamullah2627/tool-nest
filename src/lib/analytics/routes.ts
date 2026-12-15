import { articles } from "../../data/articles";
import { categories, tools } from "../../data/tools";
import { siteConfig } from "../../config/site";
import type { RouteCatalog } from "./events";

export function analyticsRoutes(): RouteCatalog {
  const { routes } = siteConfig;
  const catalog: RouteCatalog = {
    [routes.home]: { title: "SpiffyTool" },
    [routes.tools]: { title: "All Tools" },
    [routes.about]: { title: "About SpiffyTool" },
    [routes.blog]: { title: "SpiffyTool Blog" },
    [routes.privacyPolicy]: { title: "Privacy Policy" },
    [routes.termsAndConditions]: { title: "Terms and Conditions" },
    [routes.disclaimer]: { title: "Disclaimer" },
  };
  for (const category of categories.filter(({ active }) => active)) {
    catalog[routes.categories.replace("[slug]", category.id)] = {
      title: category.name,
    };
  }
  for (const tool of tools.filter(
    ({ implementationStatus }) => implementationStatus === "operational",
  )) {
    catalog[routes.tool.replace("[slug]", tool.slug)] = {
      title: tool.name,
      toolId: tool.id,
    };
  }
  for (const article of articles.filter(
    ({ status, content }) => status === "published" && content?.length,
  )) {
    catalog[`${routes.blog}/${article.slug}`] = { title: article.title };
  }
  return catalog;
}
