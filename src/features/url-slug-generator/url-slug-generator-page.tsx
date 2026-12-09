"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/design/icon";
import { JsonLd } from "@/components/seo/json-ld";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { tools } from "@/data/tools";
import { ExactToolCard } from "@/features/home/react-home-page";
import {
  DEFAULT_SLUG_OPTIONS,
  buildFullUrl,
  generateBulkSlugs,
  generateSlug,
} from "@/lib/seo/url-slug";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";
import { UrlSlugWorkspace } from "./url-slug-workspace";

const tool = tools.find((item) => item.slug === "url-slug-generator")!;
const relatedSlugs = [
  "meta-tag-generator",
  "open-graph-generator",
  "case-converter",
  "text-cleaner",
];
const examples = [
  ["Hello World", "Default settings", generateSlug("Hello World")],
  [
    "Next.js & React Development",
    "Punctuation removal",
    generateSlug("Next.js & React Development"),
  ],
  [
    "Best SEO Tools for Beginners",
    "Underscore separator",
    generateSlug("Best SEO Tools for Beginners", {
      ...DEFAULT_SLUG_OPTIONS,
      separator: "_",
    }),
  ],
  [
    "10 Tips for Better SEO!",
    "Period separator",
    generateSlug("10 Tips for Better SEO!", {
      ...DEFAULT_SLUG_OPTIONS,
      separator: ".",
    }),
  ],
  ["Café au lait", "Accent normalization", generateSlug("Café au lait")],
  ["Straße", "Explicit Latin fold", generateSlug("Straße")],
  ["Café 東京", "Unicode preservation", generateSlug("Café 東京")],
  [
    "10 Tips for Better SEO!",
    "Number removal",
    generateSlug("10 Tips for Better SEO!", {
      ...DEFAULT_SLUG_OPTIONS,
      removeNumbers: true,
    }),
  ],
  [
    "The Best SEO Tools for Beginners",
    "English stop-word removal",
    generateSlug("The Best SEO Tools for Beginners", {
      ...DEFAULT_SLUG_OPTIONS,
      removeStopWords: true,
    }),
  ],
  [
    "SEO Guide SEO Guide",
    "Duplicate-word removal",
    generateSlug("SEO Guide SEO Guide", {
      ...DEFAULT_SLUG_OPTIONS,
      removeDuplicateWords: true,
    }),
  ],
  [
    "A Practical Guide to Better Website URLs",
    "20-character complete-word limit",
    generateSlug("A Practical Guide to Better Website URLs", {
      ...DEFAULT_SLUG_OPTIONS,
      characterLimit: 20,
    }),
  ],
  [
    "hello%20world",
    "Encoded input is not decoded",
    generateSlug("hello%20world"),
  ],
] as const;
const fullUrlExample = buildFullUrl(
  "https://example.com/blog/?draft=1#preview",
  generateSlug("Café 東京"),
)!;
const duplicateExample = generateBulkSlugs("Hello World\nhello world");
const faqs = [
  [
    "What is a URL slug?",
    "A URL slug is the page-specific path segment in an address. In example.com/blog/url-slug-guide, the slug is url-slug-guide.",
  ],
  [
    "How do I convert text into a URL slug?",
    "Enter a title or phrase and the live text-to-slug converter formats it immediately. You can then adjust the separator, case, character removal, stop words, and optional length limit.",
  ],
  [
    "Is this slug generator free?",
    "Yes. SpiffyTool provides this free online slug generator without requiring an account. Your entered text is processed in your browser.",
  ],
  [
    "What makes a URL slug SEO-friendly?",
    "A useful slug is descriptive, readable, and relevant to the page. Keywords can clarify the topic, but no slug format or keyword guarantees better rankings.",
  ],
  [
    "Should I use hyphens or underscores in URLs?",
    "Hyphens are the conventional choice for separating readable words. Underscores and periods are available for projects that require them; underscores do not create an automatic ranking penalty.",
  ],
  [
    "Should URL slugs always be lowercase?",
    "Lowercase slugs often improve consistency, so the option is enabled by default. It is not a universal Google requirement, and path case sensitivity depends on your server or application.",
  ],
  [
    "How long should a URL slug be?",
    "There is no mandatory maximum. Keep enough context to describe the page clearly. The optional control accepts 1 to 255 Unicode code points, and the 75-character note is guidance rather than a search-engine rule.",
  ],
  [
    "Can I generate multiple slugs at once?",
    "Yes. Bulk mode accepts one title per line and applies the same settings to every line. You can copy the read-only results or download them as a UTF-8 TXT file.",
  ],
  [
    "Does this tool support Unicode and accented characters?",
    "Yes. It can fold many Latin accents while preserving supported Urdu, Arabic, Indic, Chinese, Japanese, Korean, and other Unicode text. It does not generally transliterate those scripts into English or ASCII.",
  ],
  [
    "Does the slug generator prevent duplicate URLs?",
    "No. Bulk mode reports matching generated slugs but preserves every row and does not add unique suffixes. It cannot inspect your website routes, CMS, or database for collisions.",
  ],
  [
    "Can I change the slug of an existing published page?",
    "Yes, but changing it changes the URL. Consider a permanent redirect, then update internal links, canonical references, sitemap entries, and important external references where practical.",
  ],
  [
    "Is my text processed privately?",
    "Slug generation and URL validation run locally in your browser. SpiffyTool does not upload or persist the entered text or visit the optional website URL, although the site still loads its normal application assets.",
  ],
] as const;

export function UrlSlugGeneratorPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const related = relatedSlugs
    .map((slug) => tools.find((item) => item.slug === slug))
    .filter(
      (item): item is NonNullable<typeof item> =>
        item?.implementationStatus === "operational",
    );
  return (
    <ToolPageLayout
      tool={tool}
      icon="route"
      heading="Free Online URL Slug Generator"
      description="Convert titles or ordinary text into one URL slug or a bulk list. Customize separators and formatting, remove optional words and characters, preview an encoded complete URL, then copy the result or download bulk slugs. Processing happens locally in your browser. The tool creates text and URL path components; it does not create or publish webpages."
    >
      <UrlSlugWorkspace />
      <section className="tool-section">
        <div className="wrap edu">
          <h2>How to Generate a URL Slug</h2>
          <p>
            Generation is live, so there is no Generate button to find. Choose
            Single Slug for one title or Bulk Generator for a list, then enter a
            title, phrase, or one title per line. Review the output as you type.
          </p>
          <ol>
            <li>Choose single or bulk mode and enter your text.</li>
            <li>Review the automatically generated slug.</li>
            <li>Select a hyphen, underscore, or period separator.</li>
            <li>
              Configure optional case, character, number, accent, stop-word, and
              duplicate-word settings.
            </li>
            <li>Enable a maximum length only when your project needs one.</li>
            <li>
              In single mode, optionally enter an HTTP or HTTPS base URL and
              review the encoded full URL.
            </li>
            <li>
              Copy the slug or complete URL. In bulk mode, copy or download the
              newline-separated TXT output.
            </li>
          </ol>
          <p>
            The optional base URL is used only for the single-slug preview. Bulk
            mode does not create full URLs, publish routes, or check whether a
            path already exists.
          </p>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap edu">
          <h2>Customize Your URL Slugs</h2>
          <h3>Separators, case, and punctuation</h3>
          <p>
            Choose one of three fixed separators: hyphen, underscore, or period.
            Hyphens are the conventional default for readable word boundaries,
            while the other choices support established project conventions.
            Lowercase conversion is enabled by default but can be disabled.
            Lowercase paths can improve consistency; they are not universally
            required, and some servers treat uppercase and lowercase paths as
            different resources.
          </p>
          <p>
            With special-character removal enabled, apostrophes are deleted and
            other unsupported character runs generally become separators. When
            it is disabled, punctuation and reserved characters such as question
            marks, hashes, slashes, and percent signs may remain in the raw
            slug. That raw text is not guaranteed to be safe in every URL
            context. The complete-URL preview encodes the slug as one path
            segment.
          </p>
          <h3>Accents, Unicode, and numbers</h3>
          <p>
            Accent normalization converts many Latin forms, including Café to
            cafe, Straße to strasse, and Łódź to lodz. This is accent folding,
            not universal transliteration. Supported Urdu, Arabic, Indic,
            Chinese, Japanese, Korean, and other Unicode letters can remain in
            their original writing systems. Numbers are preserved by default;
            the optional number setting removes Unicode numeric characters when
            dates, versions, or quantities are not meaningful to the page.
          </p>
          <h3>Stop words, duplicates, and length</h3>
          <p>
            The built-in stop-word list is English-only. Custom entries,
            separated by commas or newlines, supplement that list. Matching is
            exact-word and case-insensitive, so removing “the” does not alter
            “theme.” Stop-word removal is optional and can sometimes remove
            useful context. Duplicate-word removal is different: it removes
            repeated words inside one slug and keeps the first occurrence.
          </p>
          <p>
            The optional maximum accepts 1 to 255 Unicode code points.
            Complete-word preservation backs up to the last separator where
            possible; a single long word can still be cut at the selected
            boundary. Code-point-aware truncation does not split surrogate
            pairs, although a multi-code-point grapheme or combining sequence
            can still be split. The suggested 75 characters are editorial
            guidance, not a mandatory SEO limit.
          </p>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap edu">
          <h2>Bulk Slug Generation</h2>
          <p>
            Enter one title per line to use the bulk slug generator. Every line
            shares the same settings and remains in its original order. Interior
            blank lines remain represented, and lines that contain only removed
            characters produce an empty result with a diagnostic. The output is
            read-only and can be copied or downloaded as{" "}
            <code>generated-slugs.txt</code> with Unicode preserved as UTF-8.
          </p>
          <p>
            Duplicate inputs and different titles that produce the same slug are
            retained and reported. For example, the two-line input “Hello World”
            and “hello world” produces two{" "}
            <code>{duplicateExample[0].slug}</code> entries, both marked as
            duplicates. SpiffyTool does not remove them, add unique suffixes,
            generate bulk full URLs, or compare results with live routes or a
            database. Review collisions before publishing.
          </p>
          <p>
            There is no advertised unlimited-processing promise or hard line
            limit. A warning appears above 1,000 lines because controlled
            browser text areas and large rendered output can cost more than the
            slug calculation itself.
          </p>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>URL Slug Examples</h2>
          </div>
          <div className="slug-example-table">
            <table>
              <thead>
                <tr>
                  <th>Input Text</th>
                  <th>Setting</th>
                  <th>Actual Output</th>
                </tr>
              </thead>
              <tbody>
                {examples.map(([input, note, output]) => (
                  <tr key={`${input}-${note}`}>
                    <td>{input}</td>
                    <td>{note}</td>
                    <td>
                      <code>{output}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="example-note">
            Full URL construction removes the base query and fragment before
            appending an encoded path. “Café 東京” becomes{" "}
            <code>{fullUrlExample}</code>. Percent-encoded input is not decoded
            automatically. Entering an entire URL in the text box also treats it
            as ordinary text rather than extracting its pathname.
          </p>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap edu">
          <h2>Understanding SEO-Friendly URL Slugs</h2>
          <h3>Slugs, complete URLs, and encoding</h3>
          <p>
            A URL slug is the page-specific text at the end of a path; it is not
            the complete address. Descriptive slugs help people understand where
            a link leads and make routes easier for editors and developers to
            manage. A slug generator formats text. URL percent encoding is a
            separate operation that represents reserved or non-ASCII characters
            safely inside an address. SpiffyTool performs that encoding only when
            it constructs the optional full URL preview.
          </p>
          <p>
            Readable separators and consistent case reduce accidental variants.
            Shortening unnecessary words can help readability, but numbers such
            as a model, year, or version may be essential. Length is contextual:
            preserve enough information to distinguish the page rather than
            chasing a fixed character target. Including relevant terms can make
            an address clearer, but a keyword-rich slug does not guarantee
            search rankings.
          </p>
          <h3>Unicode, duplicates, and canonical URLs</h3>
          <p>
            Modern URLs can represent Unicode. Browsers may display readable
            characters while transmitting percent-encoded path bytes. Accent
            normalization maps selected Latin characters to simpler Latin forms;
            transliteration would attempt to rewrite one writing system into
            another, which this tool does not do.
          </p>
          <p>
            Duplicate slugs can compete for the same route in a CMS or
            framework, so they must be resolved within the publishing system. A
            canonical URL serves a different purpose: it tells search engines
            which URL is preferred among similar versions. Generating a slug
            neither creates a canonical tag nor resolves duplicate content. Use
            SpiffyTool’s{" "}
            <Link href="/tools/meta-tag-generator">Meta Tag Generator</Link>{" "}
            when you need to draft canonical metadata.
          </p>
          <h3>Changing an existing published address</h3>
          <p>
            Treat a published URL change as a migration. Where appropriate,
            configure a permanent redirect from the old URL, update internal
            links and canonical references, refresh sitemap entries, and update
            important external references where practical. This slug generator
            prepares path text only; it does not perform any of those deployment
            actions.
          </p>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="related-heading">
            <div className="sh">
              <h2>Related SEO Tools</h2>
            </div>
            <Link href="/tools/category/seo" className="btn">
              Browse SEO Tools
            </Link>
          </div>
          <div className="fcg">
            {related.map((item) => (
              <ExactToolCard tool={item} detailedIcon key={item.id} />
            ))}
          </div>
          <p className="example-note">
            Use the <Link href="/tools/case-converter">Case Converter</Link> for
            general text casing and the{" "}
            <Link href="/tools/text-cleaner">Text Cleaner</Link> for broader
            cleanup. Those tasks are separate from slug generation.
          </p>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <JsonLd data={buildFaqPageSchema(faqs)} />
            <h2>URL Slug Generator FAQs</h2>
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
            <span className="mono-d category-mono-left">/slug</span>
            <span className="mono-d category-mono-right">SEO</span>
            <h2>Explore More SEO Tools</h2>
            <p>
              Explore operational tools for metadata, social previews, URLs, and
              content workflows.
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
