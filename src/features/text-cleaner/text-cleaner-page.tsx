"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/design/icon";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { tools } from "@/data/tools";
import { ExactToolCard } from "@/features/home/react-home-page";
import { TextCleanerWorkspace } from "./text-cleaner-workspace";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";

const tool = tools.find((item) => item.slug === "text-cleaner")!;
const steps: Array<[IconName, string, string]> = [
  ["edit", "Paste or Upload Your Text", "Paste text into the editor or load one plain TXT file up to 1 MiB."],
  [
    "sliders",
    "Choose Your Cleaning Options",
    "Start with a preset or combine only the changes your text needs.",
  ],
  [
    "copy",
    "Clean, Copy or Download Your Text",
    "Run the cleaner, review the result, then copy it or download a UTF-8 TXT file.",
  ],
];
const features: Array<[IconName, string, string]> = [
  [
    "sliders",
    "Spaces, Whitespace and Line Breaks",
    "Collapse repeated horizontal whitespace, trim line edges, remove blank lines, replace tabs, or turn line breaks into spaces.",
  ],
  [
    "zap",
    "Numbers, Punctuation and Special Characters",
    "Apply separate Unicode-aware rules for numbers, punctuation and symbols instead of treating them as one character class.",
  ],
  [
    "align",
    "Emojis and Invisible Formatting",
    "Remove supported emoji sequences or a defined set of invisible formatting marks while retaining the zero-width joiner.",
  ],
  [
    "code",
    "HTML Tags and HTML Entities",
    "Extract plain text from copied markup, discard script and style content, and decode entities such as &amp; and &#39;.",
  ],
  [
    "trash",
    "URLs, Email Addresses and Duplicate Lines",
    "Remove explicit web addresses, common domain-based email addresses, or repeated whole lines with documented limits.",
  ],
  [
    "shieldCheck",
    "Quotation Marks and Dashes",
    "Convert supported curly quotes to straight quotes and typographic dash variants to an ASCII hyphen.",
  ],
];
const faqs = [
  [
    "What is an online text cleaner?",
    "An online text cleaner turns copied or typed text into a more consistent plain-text result. This tool provides 18 optional operations, and it changes the text only when you press Clean Text.",
  ],
  [
    "How do I clean text online for free?",
    "Paste or type up to 1 MiB of UTF-8 text, choose a preset or individual options, and press Clean Text. No registration is required.",
  ],
  [
    "How do I remove extra spaces without joining words?",
    "Enable Remove Extra Spaces. Runs of two or more horizontal whitespace characters become one ordinary space, so words stay separated. Use the trim option separately for whitespace at line boundaries.",
  ],
  [
    "Can I remove line breaks from text?",
    "Yes. The tool normalizes CRLF and lone CR endings, then replaces each line break with one space. Pair it with extra-space cleanup when several consecutive breaks should become one space.",
  ],
  [
    "Can I remove empty lines and tabs?",
    "Yes. Empty-line cleanup removes blank and whitespace-only lines. Tab cleanup replaces each tab with a space rather than deleting it.",
  ],
  [
    "How do I remove HTML tags from copied text?",
    "Choose Remove HTML Tags to extract readable plain text. Comments and selected embedded content such as scripts and styles are discarded. The result is plain text, not sanitized HTML for reinserting into a page.",
  ],
  [
    "Can I remove special characters without removing letters?",
    "The punctuation, number and symbol controls use separate Unicode categories and generally retain ordinary letters. The symbol option deliberately leaves extended pictographic characters for the emoji control.",
  ],
  [
    "Can I remove emojis and invisible formatting?",
    "Yes. Emoji cleanup handles supported pictographs, flags, modifiers and keycaps while retaining ©, ® and ™. Invisible cleanup targets a defined list of formatting marks and retains the zero-width joiner.",
  ],
  [
    "Does Text Cleaner support multilingual text?",
    "Unicode-aware rules generally retain ordinary accented Latin, Urdu, Arabic, Chinese, Japanese and Korean letters. Unicode normalization is not performed, and character totals count code points rather than visible grapheme clusters.",
  ],
  [
    "Can I remove duplicate lines, URLs and email addresses?",
    "Yes, with separate options. Duplicate matching is case-sensitive, ignores surrounding whitespace, keeps the first whole line and preserves order. URL and email matching covers documented common forms rather than every possible address.",
  ],
  [
    "Can I clean and download a TXT file?",
    "Yes. Load one plain TXT file up to 1 MiB, clean it manually, and download the result as cleaned-text.txt with UTF-8 content.",
  ],
  [
    "Is my text uploaded or stored?",
    "No. Entered text and TXT contents stay in browser memory and are not sent to a server or persisted by this tool. Refreshing the page may discard them; theme, favorites and recent-tool preferences are separate.",
  ],
] as const;

export function TextCleanerPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const related = tools
    .filter(
      (item) =>
        item.implementationStatus === "operational" &&
        ["word-counter", "case-converter", "remove-duplicate-lines"].includes(
          item.id,
        ),
    )
    .sort(
      (a, b) =>
        ["word-counter", "case-converter", "remove-duplicate-lines"].indexOf(
          a.id,
        ) -
        ["word-counter", "case-converter", "remove-duplicate-lines"].indexOf(
          b.id,
        ),
    );
  return (
    <ToolPageLayout
      tool={tool}
      icon="spark"
      heading="Free Online Text Cleaner"
      description="Clean up messy text without editing every line by hand. Choose from 18 cleaning options to remove extra spaces, unwanted characters, HTML tags and more. Everything is processed privately in your browser."
    >
      <TextCleanerWorkspace />
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Clean Text Online</h2>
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
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>18 Text Cleaning Options</h2>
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
            <h2>Text Cleaning Presets</h2>
          </div>
          <div className="fcg f4">
            <article className="tc">
              <h3>Basic Cleanup</h3>
              <p>
                Collapses repeated horizontal whitespace, trims both ends of
                every line and removes empty or whitespace-only lines. It is a
                practical starting point for everyday text cleanup.
              </p>
            </article>
            <article className="tc">
              <h3>Web Content Cleanup</h3>
              <p>
                Extracts plain text from HTML, decodes entities, collapses
                repeated whitespace, trims lines and removes blank lines. It
                does not produce sanitized HTML.
              </p>
            </article>
            <article className="tc">
              <h3>Single Line Cleanup</h3>
              <p>
                Replaces normalized line breaks with spaces, collapses the
                resulting space runs and trims the final line. Words remain
                separated instead of being joined.
              </p>
            </article>
            <article className="tc">
              <h3>Custom Cleanup</h3>
              <p>
                Starts with every option off so you can make a narrowly scoped
                change. Select individual operations or use the controls for an
                entire option group.
              </p>
            </article>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>Text Cleaning Before and After</h2>
          </div>
          <div className="cmp dlx">
            <CodeExample
              title="Before Cleaning"
              code={
                "<p>  Welcome   to SpiffyTool!  </p>\n\nA clean   browser-based tool."
              }
            />
            <CodeExample
              title="After Web Cleanup"
              code={"Welcome to SpiffyTool!\nA clean browser-based tool."}
            />
          </div>
          <p className="example-note">
            The example removes HTML, decodes entities, collapses spaces, trims
            lines and removes empty lines with the Web Content preset. Options
            you do not select leave their matching content unchanged.
          </p>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Understanding Text Cleaning</h2>
            <h3>How Whitespace Cleanup Works</h3>
            <p>
              Remove Extra Spaces turns a run such as <code>Hello    World</code>
              into <code>Hello World</code>. It collapses two or more horizontal
              whitespace characters to one ASCII space; it does not delete every
              space or independently trim a single boundary space. Use trimming
              for line edges. Tabs become spaces rather than disappearing.
            </p>
            <p>
              Line endings are first normalized to LF. Remove Line Breaks then
              replaces every newline with one space, so <code>Hello\nWorld</code>
              becomes <code>Hello World</code>. Several breaks can create several
              spaces unless extra-space cleanup is also enabled, and a trailing
              newline can become a trailing space unless trimming is selected.
              Remove Empty Lines is different: it drops blank and whitespace-only
              lines while retaining the remaining line structure.
            </p>
            <h3>Cleaning Text Copied from Websites</h3>
            <p>
              HTML removal extracts readable plain text from markup. Element text
              is retained, comments disappear, block endings and line breaks add
              useful separation, and table cells receive a space. Script, style,
              iframe, object, embed, SVG, MathML, template and noscript content is
              discarded before inert parsing. Nothing is mounted into the page,
              and referenced resources are not fetched.
            </p>
            <p>
              The result is plain text, not sanitized HTML that should be placed
              back into a website. If you need readable source code instead of
              extracted text, use the <Link href="/tools/html-formatter">HTML
              Formatter</Link>. Entity decoding converts examples such as
              <code>&amp;amp;</code> to <code>&amp;</code>, <code>&amp;#39;</code> to
              an apostrophe and <code>&amp;nbsp;</code> to a non-breaking space.
            </p>
            <h3>Working with Unicode and Multilingual Text</h3>
            <p>
              Unicode-aware character categories generally retain ordinary
              accented Latin, Urdu, Arabic, Chinese, Japanese and Korean letters.
              Numbers, punctuation and symbols are separate operations. Symbol
              cleanup deliberately preserves extended pictographs so emoji can
              be handled by its own control. Unicode normalization is not
              performed.
            </p>
            <p>
              Emoji cleanup supports common pictographic sequences, flags,
              modifiers and keycaps while retaining ©, ® and ™. Invisible
              cleanup removes a defined set of formatting characters rather than
              every invisible code point. The zero-width joiner remains because
              it is meaningful in scripts and joined emoji sequences. Character
              totals count Unicode code points, not grapheme clusters, so one
              visible emoji can contribute several characters.
            </p>
            <h3>When to Use a Text Cleanup Tool</h3>
            <p>
              A text cleanup tool is useful after copying text from a web page,
              PDF transcription, spreadsheet cell or exported list. You can
              remove unwanted characters, tidy whitespace, or prepare a single
              line without applying unrelated changes. URL removal recognizes
              explicit HTTP, HTTPS and <code>www.</code> addresses; bare domains
              remain. Email removal covers common domain-based forms rather than
              every RFC-valid address.
            </p>
            <p>
              Simplified duplicate-line cleanup compares whole lines with case
              sensitivity, ignores surrounding whitespace, keeps the first
              occurrence and preserves order. For case-insensitive comparison,
              keep-last behavior, sorting or repeated-only output, use the
              dedicated <Link href="/tools/remove-duplicate-lines">Remove
              Duplicate Lines tool</Link>.
            </p>
            <h3>Private Browser-side Text Processing</h3>
            <p>
              Cleaning and TXT file reading happen locally in browser memory.
              This implementation does not upload or persist the entered text;
              refreshing the page may discard it. Theme, favorites and recent
              tool preferences are separate from user content. Input is limited
              to 1 MiB measured as UTF-8 bytes, and processing begins only when
              you press Clean Text.
            </p>
            <p>
              The pipeline is deterministic: HTML, entities, invisible marks and
              web addresses run before typographic and character cleanup; tabs
              and breaks come before per-line whitespace; duplicate lines run
              last. Line endings normalize even when every option is off.
              Statistics are recorded sequentially, and UTF-8 size can increase
              when a replacement expands the output.
            </p>
            <div className="callout">
              <Icon name="info" size={20} />
              <p>
                Keep a copy of important source text before removing
                punctuation, numbers, links, emails, HTML or duplicate lines.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="related-heading">
            <div className="sh">
              <h2>Related Text Tools</h2>
            </div>
            <Link href="/tools/category/text" className="btn">
              View All Text Tools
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
            <h2>Text Cleaner FAQs</h2>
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
            <span className="mono-d category-mono-left">Aa</span>
            <span className="mono-d category-mono-right">clean</span>
            <h2>Explore More Text Tools</h2>
            <p>
              Discover free utilities for writing, formatting and everyday
              productivity.
            </p>
            <Link href="/tools/category/text" className="btn w">
              Explore Text Tools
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
    <article className="ide">
      <div className="ih">
        <i />
        <i />
        <i />
        <span>{title}</span>
      </div>
      <pre className="oc2">{code}</pre>
    </article>
  );
}
