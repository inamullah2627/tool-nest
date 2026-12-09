"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/design/icon";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { tools } from "@/data/tools";
import { ExactToolCard } from "@/features/home/react-home-page";
import { HtmlWorkspace } from "./html-workspace";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";

const tool = tools.find((item) => item.slug === "html-formatter")!;
const sample =
  '<article class="card"><h2>HTML Formatter</h2><p>Make <strong>markup</strong> easier to read.</p></article>';
const formatted =
  '<article class="card">\n  <h2>HTML Formatter</h2>\n  <p>Make <strong>markup</strong> easier to read.</p>\n</article>';
const steps: Array<[IconName, string, string]> = [
  [
    "edit",
    "Paste or Upload HTML",
    "Enter a fragment or complete document, or load a local .html or .htm file up to 2 MiB.",
  ],
  [
    "sliders",
    "Choose Your Formatting Settings",
    "Select two spaces, four spaces or tabs, then adjust wrapping and optional embedded-code formatting.",
  ],
  [
    "zap",
    "Format or Minify HTML",
    "Use the separate action that matches your goal: readable pretty print or compact HTML.",
  ],
  [
    "download",
    "Copy or Download Your HTML",
    "Review the read-only output, copy it to the clipboard or download it as an HTML file.",
  ],
];
const features: Array<[IconName, string, string]> = [
  [
    "spark",
    "HTML Beautifier and Pretty Print",
    "Add consistent indentation and line breaks so nested markup is easier to follow.",
  ],
  [
    "min",
    "HTML Minifier",
    "Collapse eligible whitespace while retaining comments, quotes, empty attributes and optional tags.",
  ],
  [
    "sliders",
    "Custom HTML Indentation",
    "Choose two spaces, four spaces or tabs and control line wrapping and existing line breaks.",
  ],
  [
    "code",
    "Embedded CSS and JavaScript Formatting",
    "Optionally reorganize code inside style and script elements; this setting is off by default.",
  ],
  [
    "download",
    "Code Size and Compression Statistics",
    "Compare line, character and UTF-8 byte counts and see the reduction for smaller minified output.",
  ],
  [
    "shieldCheck",
    "Private Browser-side Processing",
    "Process HTML in a Web Worker without sending, storing, rendering or executing the entered code.",
  ],
];
const faqs = [
  [
    "What is an HTML formatter?",
    "It rewrites HTML with consistent indentation and line breaks so the document structure is easier to read.",
  ],
  [
    "How do I format HTML online for free?",
    "Paste or upload HTML, select your indentation settings, and choose Format HTML. The tool is free and does not require registration.",
  ],
  [
    "What is the difference between HTML formatting and minification?",
    "Formatting adds indentation and line breaks for readability. Minification removes eligible whitespace to create a smaller, less readable result.",
  ],
  [
    "Can I format embedded CSS and JavaScript?",
    "Yes. Enable the advanced embedded-code option to format style and script content. It may rewrite code layout and is disabled by default.",
  ],
  [
    "Can I upload and download HTML files?",
    "Yes. Load a local .html or .htm file and download processed output as formatted.html or minified.html.",
  ],
  [
    "Is my HTML code uploaded or stored?",
    "No. Entered HTML is processed in browser memory by a Web Worker and is not sent to a server or persisted by this tool.",
  ],
  [
    "Does formatting or minification change how HTML behaves?",
    "It can in edge cases because whitespace and malformed structure may be normalized. Review and test important output in its target application.",
  ],
  [
    "Can an HTML formatter fix invalid HTML?",
    "This tool is not a validator or dedicated repair utility. Processing libraries may normalize some malformed markup, but complete detection or repair is not guaranteed.",
  ],
  [
    "What is the maximum HTML file size supported?",
    "Input and uploaded files are limited to 2 MiB (2,097,152 UTF-8 bytes).",
  ],
  [
    "Does the HTML minifier remove comments or minify CSS and JavaScript?",
    "No. The configured minifier retains comments and does not minify embedded CSS or JavaScript. It also retains attribute quotes, empty attributes, optional tags, attribute order, class order and encoded entities.",
  ],
] as const;

export function HtmlFormatterPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const related = tools
    .filter(
      (item) =>
        item.category === "developer" &&
        item.id !== tool.id &&
        item.implementationStatus === "operational",
    )
    .slice(0, 3);
  return (
    <ToolPageLayout
      tool={tool}
      icon="html"
      heading="HTML Formatter & Beautifier"
      description="Format, beautify and minify HTML online with our free HTML formatter. Customize indentation, organize embedded CSS and JavaScript, and make your markup easier to read. All code processing takes place directly in your browser."
    >
      <HtmlWorkspace />
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Format HTML Online</h2>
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
            <h2>HTML Formatter Features</h2>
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
            <h2>HTML Formatting Before and After</h2>
          </div>
          <div className="cmp">
            <CodeExample title="Before Formatting" code={sample} />
            <CodeExample title="After Formatting" code={formatted} />
          </div>
          <p className="comparison-copy">
            This valid fragment shows the formatter adding line breaks and
            two-space indentation while retaining meaningful spaces around the
            inline strong element. The output is displayed as escaped text; it
            is not rendered or executed.
          </p>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Understanding HTML Formatting and Minification</h2>
            <h3>What Is an HTML Formatter?</h3>
            <p>
              An HTML formatter applies consistent indentation and line breaks
              to make parent-child relationships easier to see. Developers,
              students and WordPress users can inspect nested containers,
              repeated components and copied snippets without manually spacing
              every line. Formatting improves readability, but it does not
              validate whether the markup is correct.
            </p>
            <h3>HTML Beautification vs Minification</h3>
            <p>
              Beautification and pretty printing add whitespace for people.
              Minification removes eligible whitespace to make delivery files
              smaller. SpiffyTool uses conservative settings that retain comments,
              attribute quotes, empty attributes, optional tags, attribute and
              class order, and encoded entities. These choices reduce risk but
              cannot guarantee identical behavior for every document.
            </p>
            <h3>When Should You Format or Minify HTML?</h3>
            <p>
              Format HTML while reviewing templates, debugging nested elements,
              teaching markup or preparing code for a pull request. Minify HTML
              when a compact production artifact is useful. Keep readable source
              in version control and test minified output in the page or system
              where it will run; no fixed compression or performance gain is
              promised.
            </p>
            <h3>HTML Whitespace and Embedded Code</h3>
            <p>
              Whitespace between inline elements can affect visible text, while
              content inside pre and textarea is deliberately whitespace
              sensitive. Embedded CSS and JavaScript formatting is optional and
              disabled by default because enabling it rewrites code layout. HTML
              minification does not minify embedded CSS or JavaScript under the
              current configuration.
            </p>
            <h3>Processing Limitations</h3>
            <p>
              Both HTML fragments and complete documents are accepted, but the
              tool is not a sanitizer, validator or universal template parser.
              Malformed markup may be normalized, and formatting or minification
              may change whitespace or structure in unusual HTML, SVG, custom
              elements, templates or nonstandard script types. Review important
              output and test it before production deployment.
            </p>
            <div className="callout">
              <Icon name="alert" size={20} />
              <p>
                The formatter never renders entered HTML, but safe display does
                not prove that processed markup is safe to publish. Validate,
                review and test production code in its actual target project.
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
              View All Developer Tools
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
            <h2>HTML Formatter FAQs</h2>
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
            <span className="mono-d category-mono-right">{"</>"}</span>
            <h2>Discover More Developer Tools</h2>
            <p>
              Explore free utilities designed to simplify your development
              workflow.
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
