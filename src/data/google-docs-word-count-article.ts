import type { Article, ArticleBlock, ArticleInline } from "./articles";

const h2 = (text: string): ArticleBlock => ({
  type: "heading",
  level: 2,
  text,
});
const p = (...content: ArticleInline[]): ArticleBlock => ({
  type: "paragraph",
  content,
});

export const googleDocsWordCountArticle: Article = {
  id: "article-google-docs-word-count",
  slug: "how-to-check-word-count-in-google-docs",
  title: "How to Check Word Count in Google Docs",
  seoTitle: "How to Check Word Count in Google Docs on Desktop and Mobile",
  omitTitleSuffix: true,
  excerpt:
    "Here’s how to check word count in Google Docs. Choose Tools → Word count on a computer or tap More → Word count on your phone. Select a passage first to count just that text.",
  category: "writing",
  cover: "count",
  featuredImage: "/blog/how-to-check-word-count-in-google-docs.webp",
  featuredImageAlt:
    "Google Docs word count showing 482 words beside a highlighted passage",
  author: "SpiffyTool Editorial",
  publishedAt: "2026-12-20",
  readingMinutes: 3,
  featured: false,
  relatedToolIds: ["word-counter"],
  status: "published",
  tags: ["Google Docs", "Word count", "Writing"],
  content: [
    h2("How to check word count in Google Docs on a computer"),
    {
      type: "list",
      ordered: true,
      items: [
        [
          "Open your document in Google Docs. Click once in the body of the document to clear any selection.",
        ],
        [
          "Open ",
          { type: "strong", text: "Tools" },
          " in the menu above the editing toolbar and choose ",
          { type: "strong", text: "Word count" },
          ".",
        ],
        [
          "Read the Words row for the document total. If you only need a quick check, click Done to return to your draft.",
        ],
      ],
    },
    p(
      "The same window gives you a page count and two character totals. Characters includes spaces. Characters excluding spaces leaves them out. For example, “first draft” has two words, 11 characters with the space and 10 without it.",
    ),
    p(
      "If a form allows 500 characters including spaces, compare your answer with the larger number. A response that fits the smaller count can still be too long to submit.",
    ),
    h2("How to see word count on Google Docs while you type"),
    p(
      "Open Tools → Word count. If you see ",
      { type: "strong", text: "Display word count while typing" },
      ", check it and click OK. A small counter appears at the bottom left of the document.",
    ),
    p(
      "Click the box to switch from words to characters when you start editing a short bio. To clear the box from your workspace, open it again and choose Hide word count.",
    ),
    h2("How to count a selection without the title or references"),
    p(
      "Suppose your abstract has a 250-word limit. Drag from the first word of the abstract through its final punctuation, leaving the heading and keywords outside the selection. Open Tools → Word count with the text still highlighted.",
    ),
    p(
      "If the window shows 263 of 1,840 words, the abstract is 13 words over the limit. The larger number covers the document. Click in the text to clear the selection before checking the full draft again.",
    ),
    p(
      "The word counter Google Docs provides skips headers, footers and footnotes in the usual document total. A heading typed in the body is different from a repeating page header. That heading counts, as does a bibliography typed at the end of your draft.",
    ),
    h2("How to check word count on Google Docs for Android, iPhone and iPad"),
    p(
      "Open the file in the Google Docs app. Tap the three-dot More menu, then tap Word count. To check one paragraph, select it before opening the menu.",
    ),
    p(
      "The mobile app lists words and characters with and without spaces. For a page total or a running count while you write, open the document on a computer.",
    ),
    h2("Why is the count missing or different?"),
    {
      type: "list",
      items: [
        [
          { type: "strong", text: "The total looks too small. " },
          "Check for highlighted text. If you expected footnotes to count toward an assignment, check the instructions and tally those notes separately.",
        ],
        [
          { type: "strong", text: "Word count is missing on mobile. " },
          "Check whether the file is open in Microsoft Office Compatibility Mode. The app doesn’t offer word count in that mode. Open a Google Docs copy instead.",
        ],
        [
          {
            type: "strong",
            text: "A submission form shows a different total. ",
          },
          "Select exactly what you pasted, including any title or byline. If the totals still differ, use the submission system’s count for its limit.",
        ],
      ],
    },
    h2("When you need more than a word count"),
    p(
      "For a speech, select only the lines you plan to say aloud. Leave out stage directions and paste the script into ",
      {
        type: "tool-link",
        toolId: "word-counter",
        text: "SpiffyTool Word Counter",
      },
      ". Its speaking time calculator gives you a starting estimate. Time a rehearsal to account for pauses and slide changes.",
    ),
    p(
      "For a written version, the same word and character counter includes a sentence counter and a paragraph counter. Compare those totals before and after splitting a dense passage. The reading time calculator estimates how long the revised text takes to read.",
    ),
  ],
};
