import { describe, expect, it } from "vitest";
import { articleDrafts } from "../../data/article-drafts";
import { articles } from "../../data/articles";
import { filterAndSortArticles, paginateArticles } from "./articles";

describe("blog article listing", () => {
  it("keeps draft records and their IDs out of the published catalog", () => {
    expect(articles).toHaveLength(14);
    const published = JSON.stringify(articles);
    for (const draft of articleDrafts) {
      for (const value of [draft.id, draft.slug, draft.title, draft.excerpt]) {
        expect(published).not.toContain(JSON.stringify(value));
      }
      expect(articles.flatMap((article) => article.relatedArticleIds ?? [])).not.toContain(draft.id);
    }
  });

  it.each([
    ["pdf", "PDF Guides", 4],
    ["seo", "meta tag generator", 1],
    ["image", "Image Guides", 2],
    ["calculators", "Calculators & Math", 1],
  ] as const)("finds %s articles by category and label", (category, search, count) => {
    const result = filterAndSortArticles(articles, {
      search,
      category,
      sort: "newest",
    });
    expect(result).toHaveLength(count);
  });

  it("filters by category and every search word", () => {
    const result = filterAndSortArticles(articles, {
      search: "robots website",
      category: "seo",
      sort: "newest",
    });
    expect(result.map((article) => article.slug)).toEqual([
      "how-to-create-robots-txt-file",
    ]);
  });

  it("sorts oldest and title order", () => {
    const oldest = filterAndSortArticles(articles, {
      search: "",
      category: "all",
      sort: "oldest",
    });
    expect(oldest[0].publishedAt).toBe("2026-11-22");
    const alphabetical = filterAndSortArticles(articles, {
      search: "",
      category: "all",
      sort: "title",
    });
    expect(alphabetical[0].title).toBe(
      "How Long Does It Take to Write 1000 Words?",
    );
  });

  it("paginates and clamps out-of-range pages", () => {
    expect(paginateArticles(articles, 1, 3).items).toHaveLength(3);
    const last = paginateArticles(articles, 99, 3);
    expect(last.currentPage).toBe(5);
    expect(last.items).toEqual(articles.slice(12));
  });
});
