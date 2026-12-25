import type { Article, ArticleBlock, ArticleInline } from "./articles";

const heading = (text: string, level: 2 | 3 = 2): ArticleBlock => ({
  type: "heading",
  level,
  text,
});
const p = (...content: ArticleInline[]): ArticleBlock => ({
  type: "paragraph",
  content,
});
const title = "How to Use an SEO Meta Tag Generator for Website SEO";

export const metaTagGeneratorArticle: Article = {
  id: "article-meta-tag-generator",
  slug: "how-to-use-seo-meta-tag-generator",
  title,
  seoTitle: title,
  omitTitleSuffix: true,
  excerpt:
    "Use SpiffyTool’s free SEO meta tag generator to write a page title and description, compare mobile and desktop previews, and check the HTML before publishing.",
  category: "seo",
  cover: "seo",
  featuredImage: "/blog/how-to-use-seo-meta-tag-generator.webp",
  featuredImageAlt:
    "Laptop showing an SEO meta tag generator and a search preview for beginner pottery classes in Portland",
  author: "Inam Ullah",
  publishedAt: "2026-12-25",
  readingMinutes: 4,
  featured: false,
  relatedToolIds: ["meta-tag-generator"],
  status: "published",
  tags: ["Meta tags", "Search preview", "Page titles"],
  content: [
    p(
      "“Classes” makes sense in a pottery studio’s navigation menu. In a search result, it leaves people guessing what they’ll learn and where. SpiffyTool’s SEO meta tag generator lets you try a more specific title, see how it reads alongside a description, and copy the HTML for that page.",
    ),
    heading("What goes into the page head?"),
    p(
      "Meta tags are HTML elements in the ",
      { type: "code", text: "<head>" },
      " that describe a page or give instructions to crawlers. The meta description summarizes the page. The title has its own ",
      { type: "code", text: "<title>" },
      " element. It labels the browser tab and can help search engines choose the clickable title in results.",
    ),
    p(
      "Think of the title as the answer to “Is this the class I’m looking for?” If Google uses your description for the snippet, you have room to answer the next question, like “Do I need to bring supplies?”",
    ),
    heading("How to use SpiffyTool’s SEO meta tag generator"),
    p(
      "Open the ",
      {
        type: "tool-link",
        toolId: "meta-tag-generator",
        text: "Meta Tag Generator",
      },
      " in SpiffyTool’s ",
      { type: "link", href: "/tools/category/seo", text: "SEO Tools" },
      " collection. Keep the page you’re editing open in another tab so you can check each detail.",
    ),
    {
      type: "list",
      ordered: true,
      items: [
        [
          "In Page Title, enter “Beginner Pottery Classes in Portland.” This is the only required field.",
        ],
        [
          "In Meta Description, try “Make your first bowl in a two-hour workshop. Clay and firing included.” Check that the class fee really covers both.",
        ],
        [
          "Paste the full page address into Website URL, including https://. Check the domain and path in Search Result Preview.",
        ],
        [
          "If the page has a preferred address, enter it in Canonical URL. Open Advanced SEO Settings to review indexing and link following.",
        ],
        [
          "Switch between Desktop and Mobile. Read the title and description together, then revise anything unclear.",
        ],
        [
          "Select Generate Meta Tags. Review Generated Meta Tags and choose Copy Code or Download HTML. After any edits, generate again to refresh the output.",
        ],
      ],
    },
    heading("Write a title and description that work together"),
    p(
      "Start with the detail that distinguishes this page from its neighbors. If the studio also teaches advanced classes, keep “Beginner” near the front. If it runs separate workshops, “Beginner Wheel Throwing in Portland” may be a better fit for one of them.",
    ),
    p(
      "Use the description for details that would help someone decide. “Explore our beginner pottery classes in Portland” repeats the title. The bowl example tells a first-time student what they’ll make, how long to set aside, and what’s included.",
    ),
    p(
      "The counters suggest 50–60 characters for the title and 150–160 for the description. Treat those ranges as editing tips. The shorter pottery example already answers the key questions. Add a pickup date if students need to return for their bowls, and skip the extra words if there’s nothing useful to add.",
    ),
    heading("What the search preview can tell you"),
    p(
      "Use Search Result Preview as a Google SERP preview tool while you write. Switch to Mobile and check whether the class level and location still stand out on a narrow screen. If the address looks unexpected, check Canonical URL first. A valid canonical takes precedence over Website URL in the preview.",
    ),
    p(
      "Like any SERP simulator, this view is illustrative. Google may choose a different title or pull a passage from the page that better matches a particular search.",
    ),
    heading("Check the canonical URL and robots settings"),
    p(
      "Suppose a newsletter links to the class page with a tracking parameter. If both addresses show the same class, use the clean class URL as the canonical. The optional field acts as a canonical tag generator, creating a link element that signals which address you prefer. Sending every class page to the studio homepage would lose that distinction.",
    ),
    p(
      "For a public class listing, the defaults of index and follow allow indexing and link following. Choosing noindex asks crawlers to keep the page out of search results. Nofollow concerns links on the page. Check both settings before copying code from a draft.",
    ),
    heading("Troubleshoot the published HTML"),
    p(
      "If generation fails, check for an empty title or an incomplete URL. Once the code is ready, update the matching elements in the page head. If your site editor already provides SEO fields, enter the values there and let the editor generate the markup.",
    ),
    p(
      "After publishing, open the live page’s source and search for the class title and ",
      { type: "code", text: 'name="description"' },
      ". If you see two descriptions, check whether a template or plugin added one automatically. Keep one source for each value. If the old wording remains, regenerate the code and confirm you saved the correct page.",
    ),
    heading("Frequently asked questions"),
    heading("Do I need to fill in Canonical URL?", 3),
    p(
      "No. You can leave it blank if your site already supplies the correct canonical link.",
    ),
    heading("Will Google show exactly what I see in Mobile?", 3),
    p(
      "No. The mobile preview helps you judge readability. The title and snippet can differ in actual results.",
    ),
    heading("Does Generate Meta Tags update my website?", 3),
    p(
      "No. You still need to publish the values in your site editor or add the generated HTML to the page head.",
    ),
  ],
};
