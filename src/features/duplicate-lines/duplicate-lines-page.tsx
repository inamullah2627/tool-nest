"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/design/icon";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { tools } from "@/data/tools";
import { ExactToolCard } from "@/features/home/react-home-page";
import { DuplicateLinesWorkspace } from "./duplicate-lines-workspace";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";

const tool = tools.find((item) => item.slug === "remove-duplicate-lines")!;
const sample = "apple\nbanana\napple\norange\nbanana\ngrape";
const cleaned = "apple\nbanana\norange\ngrape";
const duplicateOnly = "apple\nbanana";
const nonRepeated = "orange\ngrape";
const steps: Array<[IconName, string, string]> = [
  [
    "edit",
    "Enter or Paste Your Text",
    "Type, paste or upload one local TXT file up to 1 MiB.",
  ],
  [
    "sliders",
    "Choose Duplicate Removal Options",
    "Configure matching, occurrence retention, output mode and ordering.",
  ],
  [
    "layers",
    "Process Your Text",
    "Run the manual processor and review the resulting line statistics.",
  ],
  [
    "copy",
    "Copy or Download the Result",
    "Copy the read-only output or save it as a UTF-8 TXT file.",
  ],
];
const features: Array<[IconName, string, string]> = [
  [
    "list",
    "Preserve Original Line Order",
    "Keep retained lines in the order of their selected first or last occurrences.",
  ],
  [
    "layers",
    "Keep First or Last Occurrence",
    "Choose which original version represents each matching group.",
  ],
  [
    "case",
    "Case-Sensitive and Case-Insensitive Matching",
    "Keep case significant or compare lines with JavaScript lowercase mapping.",
  ],
  [
    "align",
    "Ignore Surrounding Whitespace",
    "Ignore leading and trailing whitespace for matching without rewriting retained text.",
  ],
  [
    "layers",
    "Extract Duplicate or Non-Repeated Lines",
    "Return all distinct keys, only repeated keys or only keys occurring once.",
  ],
  [
    "list",
    "Sort and Organize Lines",
    "Preserve retained order or sort by character order or Unicode code-point length.",
  ],
  [
    "check",
    "Detailed Line Statistics",
    "Review original, distinct, repeated, empty, output and removed-line counts.",
  ],
  [
    "shieldCheck",
    "Private Browser-side Processing",
    "Process entered text and local TXT contents in browser memory without uploading them.",
  ],
];
const faqs = [
  [
    "How do I remove duplicate lines online?",
    "Enter, paste or upload plain text, choose the matching and output options, then select Remove Duplicate Lines. Processing is manual rather than live.",
  ],
  [
    "Does the tool preserve the original line order?",
    "Yes. Preserve Original Order uses the positions of retained first or last occurrences. Choosing an explicit sort overrides that order.",
  ],
  [
    "What is the difference between keeping the first and last occurrence?",
    "Keep First retains the first original line in each matching group. Keep Last retains the final original line and uses its last position when original order is selected.",
  ],
  [
    "Can I remove duplicate lines without matching letter case?",
    "Yes. Turn off Case Sensitive. Comparison uses JavaScript toLowerCase(), while retained text keeps its original capitalization; this is not locale-specific case folding.",
  ],
  [
    "Can I ignore spaces when comparing duplicate lines?",
    "You can ignore leading and trailing whitespace during comparison. Retained output is not trimmed, and internal spaces and tabs remain significant.",
  ],
  [
    "What is the difference between distinct and non-repeated lines?",
    "Distinct lines are the different comparison keys, including keys that occur many times. Non-repeated lines are keys that occur exactly once.",
  ],
  [
    "Can I extract only duplicate lines from text?",
    "Yes. Duplicate Lines Only returns one retained representative for each comparison key occurring more than once, not every repeated copy.",
  ],
  [
    "Can I remove empty lines and sort the results?",
    "Yes. Empty and whitespace-only lines can be removed before grouping. Results can preserve occurrence order or use ascending, descending, shortest-first or longest-first ordering.",
  ],
  [
    "How are duplicate occurrences and removed lines calculated?",
    "Duplicate Occurrences counts repeated candidate copies beyond one per distinct key. Lines Removed compares original lines with final output, so it can also include empty-line and output-mode filtering.",
  ],
  [
    "Does the duplicate line remover support Unicode text?",
    "It preserves Unicode in retained lines and counts characters by code point. It does not normalize composed sequences, ignore zero-width characters or provide locale-aware case and sorting rules.",
  ],
  [
    "Can I remove duplicate lines from a TXT or CSV file?",
    "You can upload one plain TXT file up to 1 MiB. CSV columns and quoted fields are not parsed; pasted CSV content is treated only as ordinary whole lines.",
  ],
  [
    "Is my text uploaded or stored?",
    "No. This tool processes text and TXT contents in browser memory without uploading or persisting them. Refreshing can lose your work; recent tool IDs, favorites and theme may still be stored locally.",
  ],
] as const;

export function DuplicateLinesPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const related = tools
    .filter(
      (item) =>
        item.category === "text" &&
        item.id !== tool.id &&
        item.implementationStatus === "operational",
    )
    .sort(
      (a, b) =>
        ["word-counter", "case-converter", "text-cleaner"].indexOf(a.id) -
        ["word-counter", "case-converter", "text-cleaner"].indexOf(b.id),
    )
    .slice(0, 3);
  return (
    <ToolPageLayout
      tool={tool}
      icon="list"
      heading="Remove Duplicate Lines Online"
      description="Remove duplicate lines from text and lists with our free online duplicate line remover. Keep the first or last occurrence, customize matching options, sort your results, and process text privately in your browser."
    >
      <DuplicateLinesWorkspace />
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Remove Duplicate Lines Online</h2>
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
            <h2>Duplicate Line Remover Features</h2>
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
            <h2>Duplicate Line Removal Examples</h2>
          </div>
          <div className="cmp dlx">
            <CodeExample title="Input · 6 lines" code={sample} />
            <CodeExample
              title="Remove Duplicate Lines · 4 lines"
              code={cleaned}
            />
          </div>
          <p className="dlc">
            With default settings, two repeated copies are removed while the
            first original occurrence of each value remains in order.
          </p>
          <div className="cmp dlx">
            <CodeExample
              title="Duplicate Lines Only · 2 lines"
              code={duplicateOnly}
            />
            <CodeExample
              title="Non-Repeated Lines Only · 2 lines"
              code={nonRepeated}
            />
          </div>
          <p className="dlc">
            Duplicate-only mode returns one representative for apple and banana,
            not every repeated copy. Non-repeated mode returns orange and grape
            because each occurs exactly once.
          </p>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Understanding Duplicate Lines and Text Deduplication</h2>
            <h3>What Are Duplicate Lines?</h3>
            <p>
              Duplicate lines are complete plain-text lines that share the same
              comparison key. They can be adjacent or separated by other
              entries. This duplicate line remover is useful for copied lists,
              repeated keywords, URLs, email-address lines, product names,
              plain-text records and repeated entries in TXT files. URLs and
              email addresses are treated only as text; they are not normalized
              or validated.
            </p>
            <h3>Distinct Lines vs Non-Repeated Lines</h3>
            <p>
              Remove Duplicate Lines returns one representative for every
              distinct comparison key. Duplicate Lines Only keeps one
              representative for keys occurring more than once. Non-Repeated
              Lines Only keeps only keys occurring exactly once. A distinct line
              is therefore not necessarily non-repeated.
            </p>
            <h3>Case and Whitespace Matching</h3>
            <p>
              Matching is case-sensitive by default. When disabled, comparison
              uses JavaScript <code>toLowerCase()</code>, while the retained
              first or last line preserves its original capitalization. This is
              not locale-specific or full Unicode case folding. Ignoring
              surrounding whitespace trims only comparison keys: retained lines
              keep their original spaces, while internal spaces and tabs remain
              significant. Empty and whitespace-only lines can be filtered
              independently before grouping. For a worked example, see how to{" "}
              <Link href="/blog/how-to-remove-duplicate-lines">
                remove repeated lines while preserving their order
              </Link>.
            </p>
            <h3>How Line Sorting Works</h3>
            <p>
              Preserve Original Order follows retained first-occurrence
              positions or, in keep-last mode, retained last-occurrence
              positions. Explicit sorting overrides that order. A–Z and Z–A use
              deterministic UTF-16 code-unit comparison, so they are neither
              locale-aware nor natural numeric sorts and 10 can appear before 2.
              Shortest and longest ordering measure Unicode code points, not
              grapheme clusters; equal lengths use character ordering and then
              retained occurrence order.
            </p>
            <h3>Practical Uses of Duplicate Line Removal</h3>
            <p>
              Use the tool to clean keyword research copied as plain text,
              repeated URLs, email-address lists, product-name lists, student
              notes, data-entry batches and line-based records. It does not
              parse spreadsheet cells, CSV columns, duplicate words or duplicate
              sentences. Input is limited to 1 MiB of UTF-8 text and processing
              starts only when you select the action button.
            </p>
            <p>
              LF, CRLF and CR input are accepted, while generated output uses
              LF. Unicode content is preserved, but composed and decomposed
              sequences may remain distinct and zero-width characters remain
              significant. The tool does not preserve rich-text formatting or
              original newline separators.
            </p>
            <p>
              Statistics separate original lines, distinct comparison keys,
              repeated copies, removed empty lines and final output lines. Lines
              Removed and Removed Percentage compare the original count with the
              final mode output, so they include empty-line and output-mode
              filtering rather than representing only duplicate removal.
            </p>
            <div className="callout">
              <Icon name="info" size={20} />
              <p>
                Entered text and TXT contents stay in browser memory and are not
                persisted by this tool. Refreshing can lose your text; recent
                tool IDs, favorites and theme preferences may still be stored
                locally by the site.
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
            <h2>Remove Duplicate Lines FAQs</h2>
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
            <span className="mono-d category-mono-left">≠</span>
            <span className="mono-d category-mono-right">≡</span>
            <h2>Discover More Text Tools</h2>
            <p>
              Discover free utilities that simplify text editing, formatting and
              everyday productivity.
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
