import { expect, it } from "vitest";
import { articles } from "../../data/articles";
import { liveTools, plannedCategoryTools } from "../../data/tools";
import { getToolGuides } from "./tool-guides";

it("maps published guides back to their live tools exactly once", () => {
  const links = liveTools.flatMap((tool) =>
    getToolGuides(tool.slug).map((guide) => [tool.id, guide.slug]),
  );
  const expected = articles
    .filter((article) => article.status === "published" && article.content?.length)
    .flatMap((article) =>
      article.relatedToolIds.map((id) => [id, article.slug]),
    );
  expect(links.sort()).toEqual(expected.sort());
  expect(new Set(links.map((link) => link.join("/"))).size).toBe(links.length);
});

it("omits guides for missing and planned tools", () => {
  expect(getToolGuides("unknown")).toEqual([]);
  for (const tool of plannedCategoryTools) {
    expect(getToolGuides(tool.slug)).toEqual([]);
  }
});
