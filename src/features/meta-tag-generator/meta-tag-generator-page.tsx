"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/design/icon";
import { JsonLd } from "@/components/seo/json-ld";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { tools } from "@/data/tools";
import { ExactToolCard } from "@/features/home/react-home-page";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";
import { generateMetaTags, type MetaTagInput } from "@/lib/seo/meta-tags";
import { MetaTagWorkspace } from "./meta-tag-workspace";

const tool = tools.find((item) => item.slug === "meta-tag-generator")!;
const steps: Array<[IconName, string, string]> = [
  [
    "edit",
    "Enter the page details",
    "Add your title, optional description and a website URL for the preview.",
  ],
  [
    "sliders",
    "Configure the metadata",
    "Set an optional canonical URL, robots directives, author, charset and viewport.",
  ],
  [
    "search",
    "Review the live preview",
    "Switch between the approximate desktop and mobile search presentations.",
  ],
  [
    "copy",
    "Generate and export",
    "Generate fresh HTML, then copy it or download the HTML file.",
  ],
];
const features: Array<[IconName, string, string]> = [
  [
    "type",
    "Title Editor",
    "Write the required HTML title element with live character guidance.",
  ],
  [
    "align",
    "Meta Description Editor",
    "Add an optional description meta element and monitor its length.",
  ],
  [
    "link",
    "Canonical Link Generator",
    "Create an optional canonical link from a complete HTTP or HTTPS URL.",
  ],
  [
    "bot",
    "Robots Meta Controls",
    "Choose index or noindex and follow or nofollow without editing markup by hand.",
  ],
  [
    "sliders",
    "Advanced Metadata",
    "Add author metadata, select a charset declaration and include an optional viewport tag.",
  ],
  [
    "download",
    "Safe HTML Output",
    "Copy escaped markup or download the current generated result as meta-tags.html.",
  ],
];
const faqs = [
  [
    "What is a meta tag generator?",
    "A meta tag generator turns values you supply into HTML metadata. This tool creates a title element and supported meta or link elements; it does not write the SEO copy for you.",
  ],
  [
    "How do I generate meta tags for my website?",
    "Enter a page title, add any optional fields, review the preview, and select Generate Meta Tags. Copy the result or download it, then add the appropriate elements to your document head without duplicating metadata already managed by your CMS.",
  ],
  [
    "Is this meta tag generator free to use?",
    "Yes. The SpiffyTool meta tag generator is free to use and does not require registration.",
  ],
  [
    "What is the difference between a title tag and a meta description?",
    "The title is an HTML title element used for the browser tab and as a possible search-result title. The description is a meta element that search engines may use when creating a result snippet.",
  ],
  [
    "How long should an SEO title and meta description be?",
    "The editor shows 50–60 characters for titles and 150–160 for descriptions as practical writing guidelines. They are not mandatory Google limits, and the counter measures Unicode code points rather than pixels or grapheme clusters.",
  ],
  [
    "How accurate is the Google search preview?",
    "It is an approximate CSS preview, not a live Google result or exact pixel simulation. Google may change title links and snippets based on the query, page content, device and other signals.",
  ],
  [
    "What is a canonical tag?",
    "A canonical link identifies the preferred URL among duplicate or similar pages. It is a signal rather than a guarantee, and this tool generates the link only; it does not inspect the published page.",
  ],
  [
    "What do index, noindex, follow and nofollow mean?",
    "Index and noindex communicate whether a supporting search engine may include the page in results. Follow and nofollow communicate how it should treat links on the page. A noindex directive normally must be crawled before it can take effect.",
  ],
  [
    "Does this tool generate meta keywords?",
    "No. Google does not use the meta keywords element for web ranking, so this generator does not create it.",
  ],
  [
    "Can this tool generate Open Graph and Twitter card tags?",
    "No. Social metadata and social previews are outside this tool. Use SpiffyTool’s separate Open Graph Generator for supported social sharing markup.",
  ],
  [
    "Does this tool automatically write SEO titles and descriptions?",
    "No. You write or paste the title and description. The tool formats those values safely as HTML and provides length guidance.",
  ],
  [
    "Is my metadata processed privately?",
    "Entered metadata is processed in the browser and is not sent to a metadata API or saved as content. SpiffyTool separately stores application preferences such as theme, favorite tools and recent-tool IDs.",
  ],
] as const;

const exampleBase: MetaTagInput = {
  title: "Handmade Ceramic Mugs | River Studio",
  description:
    "Browse durable handmade ceramic mugs, learn how each piece is fired, and choose a shape and glaze for your morning coffee.",
  websiteUrl: "https://example.com/mugs",
  canonicalUrl: "https://example.com/ceramic-mugs",
  robotsIndex: "index",
  robotsFollow: "follow",
  author: "River Studio",
  charset: "UTF-8",
  includeViewport: true,
};
const examples = [
  ["Standard metadata", generateMetaTags(exampleBase)],
  [
    "Noindex with follow",
    generateMetaTags({
      ...exampleBase,
      title: "Campaign Thank-You Page",
      description:
        "Confirmation details for visitors who completed the campaign form.",
      canonicalUrl: "",
      author: "",
      robotsIndex: "noindex",
    }),
  ],
  [
    "Special characters",
    generateMetaTags({
      ...exampleBase,
      title: 'Tools & Tips for <Better> "Metadata"',
      description: 'Compare "titles" & descriptions for <sample> pages.',
      canonicalUrl: "https://example.com/guides?topic=seo&view=full",
      author: "",
    }),
  ],
] as const;

export function MetaTagGeneratorPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const related = [
    "open-graph-generator",
    "url-slug-generator",
    "html-formatter",
  ]
    .map((id) => tools.find((item) => item.id === id))
    .filter((item) => item?.implementationStatus === "operational");

  return (
    <ToolPageLayout
      tool={tool}
      icon="tag"
      heading="Free Online Meta Tag Generator"
      description="Enter your own title and description, configure canonical and robots metadata, and preview an approximate desktop or mobile search result. Generate, copy or download escaped HTML locally in your browser—the tool formats your values but does not write SEO copy automatically."
    >
      <MetaTagWorkspace />

      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Generate Meta Tags Online</h2>
          </div>
          <div className="steps s4">
            {steps.map(([icon, title, text], index) => (
              <div className="st" key={title}>
                <div className="nm">
                  <Icon name={icon} size={28} />
                  <b>0{index + 1}</b>
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <div className="edu meta-guide">
            <p>
              The title is required; the description is optional. Add a website
              URL when you want a realistic hostname and path in the preview,
              then provide a separate absolute canonical URL only when the page
              needs one. Open Advanced SEO Settings to choose indexing and
              link-following directives, add an author, select the declared
              charset, or remove the viewport element.
            </p>
            <p>
              The preview responds as you type, but the HTML output changes only
              when you select <strong>Generate Meta Tags</strong>. If you edit a
              field afterward, SpiffyTool marks the previous output as stale and
              disables copying and downloading until you generate again. Review
              the finished markup before placing it inside the document{" "}
              <code>&lt;head&gt;</code>. If a CMS or SEO plugin already manages
              the page title, description, robots directive or canonical link,
              update that system instead of inserting a duplicate element.
            </p>
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>Meta Tag Generator Features</h2>
          </div>
          <div className="fcg f3">
            {features.map(([icon, title, text]) => (
              <article className="tc" key={title}>
                <span className="cico">
                  <Icon name={icon} size={22} />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className="edu meta-guide">
            <h3>Title, description and canonical markup</h3>
            <p>
              An HTML title is a <code>&lt;title&gt;</code> element, not a meta
              element. The optional description uses{" "}
              <code>&lt;meta name=&quot;description&quot;&gt;</code>. The
              canonical generator accepts a complete HTTP or HTTPS address and
              emits one optional <code>rel=&quot;canonical&quot;</code> link. A
              canonical communicates a preferred version; it does not force
              indexing or verify the live site’s configuration.
            </p>
            <h3>Robots and advanced metadata</h3>
            <p>
              The robots control creates one HTML robots meta element.{" "}
              <code>index</code> permits indexing but does not guarantee it,
              while <code>noindex</code> asks supporting search engines to omit
              the page after they can crawl and process the directive.{" "}
              <code>follow</code> and <code>nofollow</code> concern links on the
              page. These settings are different from a root-level robots.txt
              file and an HTTP <code>X-Robots-Tag</code> header.
            </p>
            <p>
              Advanced options also cover author metadata, the declared charset
              and the responsive viewport element. Selecting ISO-8859-1 changes
              the generated declaration; it does not convert your site or
              downloaded file to that encoding. The download Blob remains UTF-8,
              so use UTF-8 for normal multilingual content and make the
              declaration match the encoding actually served by your website.
            </p>
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Desktop and Mobile Google Search Preview</h2>
            <p>
              The Google search preview is an editing aid. Desktop mode has a
              maximum card width of 600 pixels, a one-line title with CSS
              ellipsis and a two-line description clamp. Mobile mode narrows the
              card to 360 pixels, allows two title lines and clamps the
              description to three lines. The displayed hostname and decoded
              path come from the canonical or website URL; the globe is a
              generic icon, not a fetched favicon.
            </p>
            <p>
              This is CSS layout, not an exact pixel-width calculation or live
              SERP simulator. Google can create a different title link or
              snippet based on the search query, visible page content, device
              and other signals. The 50–60 title and 150–160 description ranges
              are practical editorial guidance, not ranking rules or guaranteed
              display limits. Counts use Unicode code points, so a visually
              combined emoji may count as several characters.
            </p>
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>Meta Tag Examples and Generated HTML</h2>
          </div>
          <div className="meta-examples">
            {examples.map(([heading, code]) => (
              <article className="wsp meta-example" key={heading}>
                <div className="ph2">
                  <div className="pt">
                    <h3>{heading}</h3>
                    <span className="tag2">HTML</span>
                  </div>
                </div>
                <pre
                  tabIndex={0}
                  aria-label={`${heading} generated HTML example`}
                >
                  <code>{code}</code>
                </pre>
              </article>
            ))}
          </div>
          <div className="edu meta-guide">
            <p>
              These examples are produced by the same utility as the workspace.
              The noindex example suits a confirmation page that should remain
              reachable to visitors while asking supporting search engines not
              to list it; it does not promise immediate removal. The
              special-character example shows context-aware escaping for
              quotation marks, ampersands and angle brackets.
            </p>
            <p>
              Output order is charset, optional viewport, title, optional
              description, robots, optional author and optional canonical. Empty
              optional values are omitted. The fixed input model emits at most
              one of each supported element. Text that already contains an HTML
              entity is treated as literal input and its ampersand is escaped
              again rather than silently decoded.
            </p>
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Understanding SEO Meta Tags</h2>
            <h3>Metadata helps systems describe a page</h3>
            <p>
              HTML metadata lives in the document head and supplies information
              to browsers, search engines and other software. A specific,
              descriptive title helps readers understand the destination and may
              be used as the search-result headline. A meta description
              summarizes the page and may influence whether a result feels
              relevant, but it is not a direct Google ranking factor and is not
              guaranteed to appear verbatim.
            </p>
            <h3>Search metadata is not social metadata</h3>
            <p>
              Search previews and social sharing cards are separate concerns.
              This SEO meta tag generator does not create Open Graph or Twitter
              card markup; use the operational{" "}
              <Link href="/tools/open-graph-generator">
                Open Graph Generator
              </Link>{" "}
              for supported social tags. Google also does not use the meta
              keywords element for web ranking, so it is intentionally absent.
            </p>
            <h3>Publish one authoritative set</h3>
            <p>
              Generated markup is a starting point, not an automatic
              installation or ranking guarantee. Compare it with the source
              produced by your framework, CMS or plugin. Keep one authoritative
              title, description, robots element and canonical link, and make
              sure the visible page supports the promises made in the metadata.
              The <Link href="/tools/html-formatter">HTML Formatter</Link> can
              help inspect a larger document, while the{" "}
              <Link href="/tools/url-slug-generator">URL Slug Generator</Link>{" "}
              handles readable URL paths as a separate task.
            </p>
            <h3>Local processing boundaries</h3>
            <p>
              Generation, validation and previewing use the values in the
              current browser session without uploading them to a metadata
              service. User-entered metadata is not saved as content. SpiffyTool
              separately stores theme preferences, favorite tool IDs and
              recent-tool IDs. Local processing reduces unnecessary data
              transfer, but it is not a claim of guaranteed offline operation or
              universal security.
            </p>
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="related-heading">
            <div className="sh">
              <h2>Related SEO Tools</h2>
            </div>
            <Link href="/tools/category/seo" className="btn">
              View All SEO Tools
            </Link>
          </div>
          <div className="fcg">
            {related.map(
              (item) =>
                item && (
                  <ExactToolCard tool={item} detailedIcon key={item.id} />
                ),
            )}
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <JsonLd data={buildFaqPageSchema(faqs)} />
            <h2>Meta Tag Generator FAQs</h2>
          </div>
          <div className="faq">
            {faqs.map(([question, answer], index) => (
              <div
                className={`qi ${openFaq === index ? "open" : ""}`}
                key={question}
              >
                <button
                  aria-expanded={openFaq === index}
                  onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                >
                  {question}
                  <Icon name="plus" size={20} />
                </button>
                <p className="qa">{answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="tool-cta">
        <div className="wrap">
          <div className="cta">
            <span className="mono-d category-mono-left">&lt;meta&gt;</span>
            <span className="mono-d category-mono-right">SEO</span>
            <h2>Explore More SEO Tools</h2>
            <p>
              Continue with focused tools for social metadata, URL paths and
              other browser-based workflows.
            </p>
            <Link href="/tools/category/seo" className="btn w">
              Explore SEO Tools
            </Link>
            <Link href="/tools" className="sl">
              View All Tools
            </Link>
          </div>
        </div>
      </section>
    </ToolPageLayout>
  );
}
