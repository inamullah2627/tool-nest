"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/design/icon";
import { JsonLd } from "@/components/seo/json-ld";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { tools } from "@/data/tools";
import { ExactToolCard } from "@/features/home/react-home-page";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";
import { CssWorkspace } from "./css-workspace";

const tool = tools.find((item) => item.slug === "css-minifier")!;
const before = `/* Product card */
.product-card {
  display: flex;
  gap: 16px;
  padding: 24px;
  color: #ffffff;
  background-color: #336699;
}

.product-card:hover {
  background-color: #224466;
}`;
const after =
  ".product-card{display:flex;gap:16px;padding:24px;color:#fff;background-color:#369}.product-card:hover{background-color:#246}";
const steps: Array<[IconName, string, string]> = [
  [
    "edit",
    "Paste or Upload CSS",
    "Enter CSS in the editor or open one local .css file up to 2 MiB.",
  ],
  [
    "sliders",
    "Choose Your Processing Settings",
    "Keep recognized license comments by default and choose indentation for beautification.",
  ],
  [
    "min",
    "Minify or Beautify CSS",
    "Run either manual action. The browser Worker reports structural or parser errors without applying your stylesheet.",
  ],
  [
    "download",
    "Copy or Download Your CSS",
    "Review the read-only result, compare UTF-8 byte sizes, then copy or download it.",
  ],
];
const features: Array<[IconName, string, string]> = [
  [
    "min",
    "CSS Compression",
    "Remove regular comments, unnecessary formatting whitespace and trailing semicolons while shortening supported values.",
  ],
  [
    "spark",
    "CSS Beautifier and Formatter",
    "Format compact CSS with two spaces, four spaces or tabs for easier review and editing.",
  ],
  [
    "file",
    "License Comment Preservation",
    "Retain recognized /*! , @license and @preserve comments by default, or disable preservation when appropriate.",
  ],
  [
    "code",
    "Conservative CSS Minification",
    "Keep CSSO structural optimization and forced media-query merging disabled to reduce transformation risk.",
  ],
  [
    "bar",
    "File Size and Compression Statistics",
    "Compare lines, Unicode code-point characters and UTF-8 bytes, including the exact byte-reduction percentage.",
  ],
  [
    "shieldCheck",
    "Private Browser-side Processing",
    "Process CSS in a local Web Worker without uploading, persisting or applying the entered stylesheet.",
  ],
];
const faqs = [
  [
    "What is a CSS minifier?",
    "A CSS minifier parses a stylesheet and removes formatting characters browsers do not need. It may also normalize supported values, producing a smaller delivery file.",
  ],
  [
    "How do I minify CSS online for free?",
    "Paste CSS or upload one .css file, keep or change the license-comment setting, and select Minify CSS. You can then copy or download the result without registration.",
  ],
  [
    "What is the difference between CSS minification and beautification?",
    "Minification creates compact delivery CSS. Beautification adds indentation and line breaks so code is easier for people to read and edit.",
  ],
  [
    "Does minifying CSS change how my website looks?",
    "It is intended to preserve supported CSS behavior, but semantic equivalence is not guaranteed. Review and test important stylesheets because values and token serialization can change.",
  ],
  [
    "Does the CSS minifier preserve license comments?",
    "Recognized /*! comments and comments containing @license or @preserve are retained by default. You can disable preservation, but removing a notice does not remove any licensing obligation.",
  ],
  [
    "Does this tool support CSS variables and modern CSS?",
    "Regression tests cover custom properties, var(), calc(), traditional media queries, keyframes and selected modern colors. Native nesting and range-style media queries are rejected, and universal modern CSS support is not claimed.",
  ],
  [
    "Is my CSS code uploaded or stored?",
    "No. Entered CSS is processed locally in browser memory and is not uploaded or persisted by this tool. SpiffyTool may separately store favorite and recent tool IDs.",
  ],
  [
    "Can I upload and download CSS files?",
    "Yes. Open one standard .css file, process it locally, and download the minified or beautified result as a CSS file.",
  ],
  [
    "What is the maximum CSS file size supported?",
    "The input and file limit is 2 MiB (2,097,152 UTF-8 bytes). Larger input is rejected before processing.",
  ],
  [
    "What is the difference between CSS minification and Gzip compression?",
    "Minification rewrites stylesheet source to use fewer bytes. Gzip and Brotli are HTTP transfer encodings applied by a server or CDN; this tool does not perform either transfer-compression format.",
  ],
] as const;

export function CssMinifierPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const related = tools
    .filter(
      (item) =>
        item.category === "developer" &&
        item.id !== tool.id &&
        item.implementationStatus === "operational",
    )
    .slice(0, 4);
  return (
    <ToolPageLayout
      tool={tool}
      icon="min"
      heading="CSS Minifier & Compressor"
      description="Minify CSS online with our free CSS minifier and compressor. Reduce unnecessary whitespace, preserve important license comments, or beautify CSS for easier reading. Process your stylesheets privately in your browser."
    >
      <CssWorkspace />
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Minify CSS Online</h2>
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
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>CSS Minifier Features</h2>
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
          <div className="sh c">
            <h2>CSS Minification Before and After</h2>
          </div>
          <div className="cmp cm2">
            <CodeExample title="Readable CSS — 184 UTF-8 bytes" code={before} />
            <CodeExample title="Minified CSS — 124 UTF-8 bytes" code={after} />
          </div>
          <p className="example-note">
            Generated with this page&apos;s configured processor, the example
            saves 60 bytes, or 32.6%. Results vary with the stylesheet; the
            workspace always calculates its percentage from actual UTF-8 byte
            counts.
          </p>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Understanding CSS Minification and Compression</h2>
            <h3>What Is a CSS Minifier?</h3>
            <p>
              A CSS minifier converts readable source into a compact
              representation. It removes regular comments and formatting
              whitespace, drops eligible trailing semicolons, and may shorten
              supported colors, numbers, URLs and other tokens. Smaller source
              can reduce the number of stylesheet bytes transferred, although
              the result depends on the original code and the server&apos;s
              delivery configuration.
            </p>
            <h3>CSS Minification vs Beautification</h3>
            <p>
              Minification is intended for files delivered to browsers. CSS
              beautification serves the opposite editing need: it adds
              consistent indentation and line breaks without acting as a CSS
              validator. Use the separate Beautify action when inherited or
              compact code needs review, then keep a readable source file under
              version control.
            </p>
            <h3>CSS Minification vs Gzip and Brotli</h3>
            <p>
              Minification changes the CSS source before deployment. Gzip and
              Brotli compress bytes during HTTP transfer and are configured on a
              web server, hosting platform or CDN. They complement minification,
              but they are different processes. This CSS compressor does not
              generate Gzip or Brotli files.
            </p>
            <h3>When Should You Minify CSS?</h3>
            <p>
              Minify a reviewed production build when reducing stylesheet size
              is useful. Preserve license notices when required, and test the
              processed file in the browsers your project supports. Custom
              properties can contain intentionally flexible token streams, while
              fallback declarations and shorthand/longhand ordering can depend
              on the cascade, so important output deserves a source comparison
              and visual regression check.
            </p>
            <p>
              License notices often describe copyright or redistribution terms.
              Keeping a recognized comment can preserve that information in a
              compact production file. The preference is enabled by default;
              disabling it only changes output comments and does not change the
              obligations attached to third-party code.
            </p>
            <h3>CSS Compatibility and Processing Limitations</h3>
            <p>
              SpiffyTool uses CSSO with structural optimization and forced
              media-query merging disabled. This conservative configuration
              avoids aggressive selector merging and rule restructuring, but it
              does not guarantee identical rendering or lossless source text.
              CSSO can normalize colors, numeric values, URL quoting and other
              supported representations.
            </p>
            <p>
              The pre-check detects certain unbalanced braces, brackets,
              parentheses, strings and comments; it is not comprehensive grammar
              or property validation. Malformed-but-balanced CSS may be
              accepted, normalized or rejected by the processing libraries.
              Native CSS nesting and range-style media queries are currently
              rejected. The input limit is 2 MiB (2,097,152 UTF-8 bytes).
            </p>
            <div className="callout">
              <Icon name="info" size={20} />
              <p>
                Keep the original stylesheet and test minified output before
                production deployment. Entered CSS is displayed as escaped text
                and is never applied to this page.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="related-heading">
            <div className="sh">
              <h2>Related Developer Tools</h2>
            </div>
            <Link href="/tools/category/developer" className="btn">
              Browse Developer Tools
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
            <h2>CSS Minifier FAQs</h2>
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
            <span className="mono-d category-mono-left">{"{ }"}</span>
            <span className="mono-d category-mono-right">.css</span>
            <h2>Discover More Developer Tools</h2>
            <p>
              Explore browser-based utilities for formatting, validating and
              preparing code for everyday development work.
            </p>
            <Link href="/tools/category/developer" className="btn w">
              Explore Developer Tools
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
    <div className="ide">
      <div className="ih">
        <i />
        <i />
        <i />
        <span>{title}</span>
      </div>
      <pre className="oc2">
        <code>{code}</code>
      </pre>
    </div>
  );
}
