"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/design/icon";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { tools } from "@/data/tools";
import { ExactToolCard } from "@/features/home/react-home-page";
import { OpenGraphWorkspace } from "./open-graph-workspace";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";
import {
  DEFAULT_OPEN_GRAPH_INPUT,
  generateOpenGraphMetadata,
  type OpenGraphInput,
} from "@/lib/seo/open-graph";

const tool = tools.find((item) => item.slug === "open-graph-generator")!;
const steps: Array<[IconName, string, string]> = [
  [
    "edit",
    "Enter Your Page Information",
    "Add a title and absolute page URL, plus an optional description, site name and public sharing-image URL.",
  ],
  [
    "sliders",
    "Customize and Preview",
    "Choose the locale and type, add relevant advanced fields, and optionally inspect a local image and its dimensions.",
  ],
  [
    "copy",
    "Copy Your Meta Tags",
    "Configure Twitter metadata, review the four live previews, click Generate, then copy or download the selected output.",
  ],
];
const features: Array<[IconName, string, string]> = [
  [
    "share",
    "Open Graph Metadata",
    "Create core properties plus advanced image, article and profile metadata.",
  ],
  [
    "msg",
    "Twitter Card Generation",
    "Build Summary or Summary Card with Large Image metadata.",
  ],
  [
    "eye",
    "Four Live Previews",
    "Review illustrative Facebook, LinkedIn, X and WhatsApp cards.",
  ],
  [
    "upload",
    "Local Image Preview",
    "Inspect a local image and detect its actual pixel dimensions.",
  ],
  [
    "shieldCheck",
    "Validated Output",
    "Reject malformed values and omit empty or invalid properties.",
  ],
  [
    "code",
    "Safe HTML Export",
    "Copy or download escaped code that is never executed.",
  ],
];
const faqs = [
  [
    "What is an Open Graph tag generator?",
    "It composes social-sharing meta elements such as og:title, og:url and og:image. You still need to add the generated HTML to your website.",
  ],
  [
    "How do I generate Open Graph meta tags?",
    "Enter a title and valid absolute page URL, add optional metadata, review the previews, and click Generate Meta Tags. Then copy or download the selected output.",
  ],
  [
    "Is this Open Graph generator free?",
    "Yes. The SpiffyTool generator can be used without payment or an account.",
  ],
  [
    "What are the essential Open Graph tags?",
    "The protocol's basic properties are og:title, og:type, og:image and og:url. This tool requires a title and page URL, while the image remains optional.",
  ],
  [
    "What is the recommended Open Graph image size?",
    "About 1200 × 630 pixels is common guidance for a 1.91:1 image. It is not universal, and platforms may crop or resize images differently.",
  ],
  [
    "Can I preview Facebook, LinkedIn, X and WhatsApp links?",
    "Yes, through illustrative previews of entered information. They do not fetch a published page or reproduce each platform's current interface exactly.",
  ],
  [
    "What is the difference between Open Graph and Twitter cards?",
    "Open Graph is read by many sharing services. X also supports twitter:* metadata, which can reuse Open Graph values or contain independent overrides.",
  ],
  [
    "What is the difference between Summary and Summary Large Image cards?",
    "Summary uses a compact square thumbnail. Summary Large Image gives the image more space. The selection does not guarantee X will render that exact layout.",
  ],
  [
    "Can I use a local image for Open Graph metadata?",
    "A local image can be previewed and measured, but it is not uploaded, hosted or placed in tags. Social crawlers need a public HTTP or HTTPS image URL.",
  ],
  [
    "Where should I add generated Open Graph tags?",
    "Place them in the document head of the page they describe. Review existing framework, theme or SEO-plugin output first to avoid conflicting duplicates.",
  ],
  [
    "Do Open Graph tags improve Google rankings?",
    "They are primarily social-sharing metadata and do not guarantee higher Google rankings, engagement or click-through rates.",
  ],
  [
    "Does this tool validate existing website metadata?",
    "No. It checks entered values syntactically but does not fetch a website, inspect installed tags, test image availability or score a published page.",
  ],
  [
    "Why might social platforms show outdated link previews?",
    "Platforms often cache metadata and images. They may also choose fallback fields, crop differently or decline to display a card.",
  ],
  [
    "Is my metadata and local image processed privately?",
    "Entered metadata stays in the workspace, and local images remain in browser memory. The tool does not upload files or fetch the URLs you enter.",
  ],
] as const;

const exampleInput = (values: Partial<OpenGraphInput>): OpenGraphInput => ({
  ...DEFAULT_OPEN_GRAPH_INPUT,
  ...values,
});

const examples = [
  [
    "Standard website",
    exampleInput({
      title: "Northwind Studio",
      description: "Practical design resources for small teams.",
      url: "https://example.com/studio",
      siteName: "Northwind Studio",
      imageUrl: "https://example.com/images/studio-card.jpg",
      imageAlt: "Northwind Studio design workspace",
    }),
  ],
  [
    "Article metadata",
    exampleInput({
      title: "A Practical Guide to Social Metadata",
      url: "https://example.com/guides/social-metadata",
      type: "article",
      articleAuthor: "https://example.com/authors/maya",
      articlePublishedTime: "2026-12-01T10:00:00Z",
      articleSection: "Web Publishing",
      articleTags: "Open Graph, Social Media",
    }),
  ],
  [
    "Profile metadata",
    exampleInput({
      title: "Maya Chen",
      url: "https://example.com/people/maya",
      type: "profile",
      profileFirstName: "Maya",
      profileLastName: "Chen",
      profileUsername: "mayachen",
    }),
  ],
  [
    "Advanced image metadata",
    exampleInput({
      title: "Public Image Example",
      url: "https://example.com/image-example",
      imageUrl: "http://example.com/images/card.jpg",
      secureImageUrl: "https://example.com/images/card.jpg",
      imageType: "image/jpeg",
      imageWidth: "1200",
      imageHeight: "630",
      imageAlt: "A labeled example social card",
    }),
  ],
  [
    "Twitter Summary Card",
    exampleInput({
      title: "Compact Card Example",
      url: "https://example.com/compact-card",
      twitterCard: "summary",
    }),
  ],
  [
    "Twitter Summary Large Image",
    exampleInput({
      title: "Large Image Card Example",
      url: "https://example.com/large-card",
      imageUrl: "https://example.com/images/large-card.jpg",
    }),
  ],
  [
    "Independent Twitter overrides",
    exampleInput({
      title: "Open Graph Heading",
      url: "https://example.com/overrides",
      twitterUseOpenGraph: false,
      twitterTitle: "A shorter X heading",
      twitterDescription: "Independent card copy.",
      twitterImageUrl: "https://example.com/images/x-card.png",
      twitterImageAlt: "Independent X card artwork",
      twitterSite: "example",
    }),
  ],
  [
    "Escaped special characters",
    exampleInput({
      title: 'Design & "Build" <Safely>',
      description: "Literal entity: &amp;",
      url: "https://example.com/safe-output",
    }),
  ],
  [
    "Multilingual metadata",
    exampleInput({
      title: "سوشل میٹا ڈیٹا — 社交元数据 😀",
      description: "اردو، العربية、日本語 and emoji remain Unicode text.",
      url: "https://example.com/multilingual",
    }),
  ],
] as const;

export function OpenGraphGeneratorPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const relatedIds = [
    "meta-tag-generator",
    "url-slug-generator",
    "html-formatter",
    "image-compressor",
  ];
  const related = relatedIds
    .map((id) => tools.find((item) => item.id === id))
    .filter((item): item is (typeof tools)[number] =>
      Boolean(item && item.implementationStatus === "operational"),
    );
  return (
    <ToolPageLayout
      tool={tool}
      icon="share"
      heading="Free Open Graph Tag Generator"
      description="Create Open Graph and Twitter/X card metadata, preview entered information across Facebook, LinkedIn, X and WhatsApp, and copy or download the generated HTML. You can also inspect a local image and configure advanced image, article and profile properties. Metadata and local images are processed in your browser; this tool does not create images, inspect published pages or install tags automatically."
    >
      <OpenGraphWorkspace />
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Generate Open Graph Meta Tags</h2>
          </div>
          <div className="steps">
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
          <div className="edu">
            <p>
              Start with the page title and a valid absolute HTTP or HTTPS page
              URL. Add a description and public image URL when available, then
              set the site name, locale and Open Graph type. Advanced settings
              provide image details, one alternative locale, and the supported
              article or profile fields. A local JPEG, PNG or WebP can be
              selected for visual review and dimension detection; use the
              detected dimensions only when they match the intended public
              image.
            </p>
            <p>
              Next, enable or disable Twitter metadata, select a Summary or
              Summary Large Image card, and decide whether to reuse the Open
              Graph values or enter independent Twitter fields. Switch among the
              four illustrative previews as you work. The previews update live,
              but the HTML does not: click <b>Generate Meta Tags</b>, choose All
              Tags, Open Graph or Twitter Cards, then copy or download the code.
              Add the appropriate elements to the website&apos;s document head.
              Editing any metadata after generation clears the old output so
              stale code cannot be copied accidentally.
            </p>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>Open Graph Generator Features</h2>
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
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Social Media Link Previews</h2>
            <p>
              The built-in open graph preview offers four local, illustrative
              card layouts. Facebook uses a wide image above the domain, title
              and description. LinkedIn uses a similar wide card but hides the
              description in this representation. X switches between a wide
              image and a compact square-thumbnail layout according to the
              selected card type. WhatsApp uses a square image beside the text.
            </p>
            <p>
              Cards are at most 520 pixels wide. Wide images use a 1.91:1
              container, while X Summary and WhatsApp use square side
              thumbnails. Local images fill those containers with
              <code>object-fit: cover</code>, so portrait, landscape and square
              files may be cropped. Long text wraps rather than copying a
              platform&apos;s proprietary limits, and long domains are
              ellipsized. The Image URL field is not fetched, so only a selected
              local image appears visually in these previews.
            </p>
            <p>
              Treat each card as a composition aid, not a screenshot of a live
              service. Platforms can crop or truncate differently, cache older
              metadata, choose fallback values, change their presentation, or
              decline to display a card.
            </p>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Twitter Card Generator</h2>
            <p>
              Twitter/X metadata is optional. A Summary Card represents a
              compact link with a square thumbnail; Summary Large Image gives
              the image more space. Image dimensions do not select a card
              automatically, and X ultimately controls whether and how a card
              appears. App and Player Cards are outside this tool&apos;s scope.
            </p>
            <p>
              Usernames may be entered with or without a leading @. Valid ASCII
              letters, numbers and underscores are normalized to one leading @,
              with a maximum of 15 characters. Use Open Graph Information
              generates explicit twitter title, description, image and image-alt
              tags from the Open Graph form. Turn it off to provide independent
              overrides.
            </p>
            <p>
              This combined social media meta tag generator keeps Open Graph and
              Twitter output in separate tabs as well as one combined view. It
              supports shared defaults with a shorter X headline, different
              artwork or creator attribution.
            </p>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>Open Graph Meta Tag Examples</h2>
          </div>
          <div className="og-code-examples">
            {examples.map(([title, input]) => (
              <CodeExample
                title={title}
                code={generateOpenGraphMetadata(input).all.join("\n")}
                key={title}
              />
            ))}
          </div>
          <p className="example-note">
            Every block above is produced by the same utility as the workspace,
            in its real generation order. Open Graph uses the property
            attribute; Twitter metadata uses name. Values are escaped for an
            HTML attribute. Existing entity text is treated literally and
            escaped again. Replace the reserved example URLs and add an
            appropriate complete set to the page head.
          </p>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Understanding Open Graph and Social Metadata</h2>
            <h3>Core Open Graph properties</h3>
            <p>
              Open Graph lets a page describe itself to services that create
              link cards. Its basic properties are <code>og:title</code>,
              <code>og:type</code>, <code>og:image</code> and
              <code>og:url</code>. This workspace requires a title and absolute
              page URL before generation, but keeps the image optional.
              Image-optional output does not contain every basic property.
            </p>
            <p>
              The description supplies summary copy; site name identifies the
              publisher; locale uses values such as <code>en_US</code> or
              <code>ur_PK</code>; and one alternative locale may be included.
              The <code>og:url</code> identifies the social object. It does not
              create or replace a separate HTML canonical link.
            </p>
            <h3>Public images and advanced image properties</h3>
            <p>
              When a primary HTTP or HTTPS image URL is valid, the generator can
              add an HTTPS secure URL, MIME type, pixel width, pixel height and
              alternative text. Those values should describe the actual public
              file. Syntax checks do not prove that an image exists, is
              reachable, has the stated dimensions or matches the MIME type.
            </p>
            <p>
              Local JPEG, PNG and WebP files up to 10 MiB (10,485,760 bytes) can
              be decoded in browser memory for preview and dimension detection.
              They are not uploaded or hosted, and temporary Blob URLs never
              enter generated metadata. Remote page and image URLs are not
              fetched. Applying local dimensions is appropriate only when the
              local file matches the published image. The 1200 × 630 checklist
              checks minimum width and height, not exact aspect ratio.
            </p>
            <h3>Article, profile and type-only selections</h3>
            <p>
              Article output supports author, published and modified dates,
              section, and repeated comma-separated tags. Profile output
              supports first name, last name and username. Product,
              <code>video.other</code> and <code>music.song</code> change only
              <code>og:type</code>; there are no dedicated fields for those
              types.
            </p>
            <h3>Social, search and structured metadata</h3>
            <p>
              Open Graph and Twitter cards are primarily for social sharing.
              They differ from HTML titles, descriptions, robots directives and
              canonical links used in search workflows, and from JSON-LD
              structured data. Social tags do not guarantee higher Google
              rankings, engagement or click-through rates.
            </p>
            <p>
              Counts measure Unicode code points, not visual width or
              user-perceived grapheme clusters, and values are never truncated.
              About 60 title characters and 150–160 description characters are
              review guidance rather than universal limits. Alternative text
              should describe meaningful image content concisely.
            </p>
            <h3>Installation, validation and cached cards</h3>
            <p>
              Add the tags to the document head through your framework,
              template, CMS or SEO plugin. Review existing output first: this
              tool neither inspects nor removes installed tags, and duplicates
              can create inconsistent previews. Generation checks entered
              syntax; it is not published-page validation. Platforms may
              continue to show cached metadata or images after a page changes.
            </p>
            <div className="callout">
              <Icon name="info" size={20} />
              <p>
                Check your existing theme, framework or SEO plugin before adding
                tags manually so you do not publish duplicate metadata.
              </p>
            </div>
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
            {related.map((item) => (
              <ExactToolCard tool={item} detailedIcon key={item.id} />
            ))}
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <JsonLd data={buildFaqPageSchema(faqs)} />
            <h2>Open Graph Generator FAQs</h2>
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
            <span className="mono-d category-mono-left">og:</span>
            <span className="mono-d category-mono-right">share</span>
            <h2>Explore More SEO Tools</h2>
            <p>
              Discover free utilities for metadata, URLs and content workflows.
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

function CodeExample({ title, code }: { title: string; code: string }) {
  return (
    <article>
      <header>
        <span />
        <span />
        <span />
        <b>{title}</b>
      </header>
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
    </article>
  );
}
