import { describe, expect, it } from "vitest";
import { articles } from "../../data/articles";
import { categories, tools } from "../../data/tools";
import {
  getGlobalSearchIndex,
  highlightSearchText,
  searchGlobalContent,
  tokenizeSearchQuery,
} from "./global-search";

describe("global search", () => {
  it("matches case-insensitively and supports partial titles", () => {
    expect(
      searchGlobalContent("JsOn").some((item) => item.id === "json-formatter"),
    ).toBe(true);
    expect(
      searchGlobalContent("count").some((item) => item.id === "word-counter"),
    ).toBe(true);
  });

  it("requires every keyword and applies curated synonyms", () => {
    expect(searchGlobalContent("beautify json")[0]?.id).toBe("json-formatter");
    expect(searchGlobalContent("word metadata")).toHaveLength(0);
  });

  it("filters content types and sorts titles", () => {
    expect(
      searchGlobalContent("tools", "category").every(
        (item) => item.type === "category",
      ),
    ).toBe(true);
    const titles = searchGlobalContent("tools", "all", "az").map(
      (item) => item.title,
    );
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b)));
  });

  it("excludes planned tools, inactive categories and unpublished articles", () => {
    const index = getGlobalSearchIndex();
    const hrefs = (type: "tool" | "category" | "article") =>
      index
        .filter((item) => item.type === type)
        .map((item) => item.href)
        .sort();
    expect(hrefs("tool")).toEqual(
      tools
        .filter((tool) => tool.implementationStatus === "operational")
        .map((tool) => "/tools/" + tool.slug)
        .sort(),
    );
    expect(hrefs("category")).toEqual(
      categories
        .filter((category) => category.active)
        .map((category) => "/tools/category/" + category.id)
        .sort(),
    );
    expect(hrefs("article")).toEqual(
      articles
        .filter(
          (article) =>
            article.status === "published" && article.content?.length,
        )
        .map((article) => "/blog/" + article.slug)
        .sort(),
    );
  });

  it("tokenizes repeated whitespace and creates safe highlight segments", () => {
    expect(tokenizeSearchQuery("  JSON   formatter json ")).toEqual([
      "json",
      "formatter",
    ]);
    expect(highlightSearchText("JSON <script>", "json")).toEqual([
      { text: "JSON", match: true },
      { text: " <script>", match: false },
    ]);
  });
});
