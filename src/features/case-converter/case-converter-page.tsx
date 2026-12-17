"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/design/icon";
import { ScrollableTable } from "@/components/tools/scrollable-table";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { tools } from "@/data/tools";
import { ExactToolCard } from "@/features/home/react-home-page";
import { CASE_MODES, convertCase } from "@/lib/text/case-converter";
import { CaseConverterWorkspace } from "./case-converter-workspace";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";

const tool = tools.find((item) => item.slug === "case-converter")!;
const steps: Array<[IconName, string, string]> = [
  [
    "edit",
    "Enter or Paste Your Text",
    "Type, paste or upload one plain TXT file containing the text you want to convert.",
  ],
  [
    "case",
    "Choose a Conversion Mode",
    "Select one of twelve standard or developer case modes.",
  ],
  [
    "copy",
    "Review Your Converted Text",
    "Compare the original and read-only result with independent word, character and line counts.",
  ],
  [
    "download",
    "Copy or Download Your Result",
    "Copy the converted text, download it as a TXT file or use it as the next input.",
  ],
];
const features: Array<[IconName, string, string]> = [
  [
    "zap",
    "Uppercase and Lowercase Conversion",
    "Change lowercase to uppercase or uppercase to lowercase while generally preserving plain-text spacing and punctuation.",
  ],
  [
    "case",
    "Sentence and Title Case",
    "Create sentence-style capitalization or a general headline-style result with defined minor-word rules.",
  ],
  [
    "code",
    "Capitalized, Alternating and Inverse Case",
    "Capitalize every recognized word, apply deterministic alternating case or switch existing letter case.",
  ],
  [
    "bar",
    "Programming Case Conversion",
    "Create camelCase, PascalCase, snake_case, kebab-case and CONSTANT_CASE from recognized tokens.",
  ],
  [
    "upload",
    "Live Text Statistics",
    "Compare words, Unicode code-point characters and logical lines independently for input and output.",
  ],
  [
    "shieldCheck",
    "Private Browser-side Processing",
    "Conversion, statistics, TXT reading and downloading happen locally in your browser session.",
  ],
];
const exampleInput = (mode: (typeof CASE_MODES)[number]["id"]) => {
  if (mode === "title" || mode === "capitalized")
    return "the lord of the rings";
  if (mode === "inverse") return "Hello WORLD";
  if (["camel", "pascal", "snake", "kebab", "constant"].includes(mode))
    return "API response code";
  return "hello world";
};
const faqs = [
  [
    "What is a case converter?",
    "A case converter changes the capitalization of plain text or rebuilds recognized words in a programming naming convention without manual retyping.",
  ],
  [
    "How do I convert uppercase to lowercase online?",
    "Enter or paste your uppercase text, then select lowercase. The converted result updates automatically and can be copied or downloaded.",
  ],
  [
    "How do I convert lowercase to uppercase?",
    "Enter the lowercase text and select UPPERCASE. Spaces, punctuation, numbers and line breaks are generally preserved.",
  ],
  [
    "What is the difference between sentence case and title case?",
    "Sentence case lowercases the text and capitalizes detected sentence starts. Title Case capitalizes the first, last and principal recognized words on each line while leaving a defined list of minor words lowercase.",
  ],
  [
    "What is the difference between title case and capitalized case?",
    "Capitalized Case starts every recognized word with a capital. Title Case leaves common minor words such as ‘and’, ‘of’ and ‘the’ lowercase unless first or last.",
  ],
  [
    "What are camelCase, snake_case and PascalCase?",
    "They are programming naming conventions. This tool tokenizes words and common identifier boundaries, then joins them as camelCase, snake_case or PascalCase. The result is not guaranteed to be valid in every language.",
  ],
  [
    "How do alternating case and inverse case work?",
    "Alternating Case begins lowercase and advances only for cased Unicode code points. Inverse Case switches each letter’s existing case, but Unicode expansions mean it is not universally reversible.",
  ],
  [
    "Does the case converter preserve spaces and line breaks?",
    "Standard modes generally preserve plain-text spaces and punctuation. Preserve Line Breaks keeps newline separators; turning it off joins standard-mode lines with one space. Programming modes intentionally remove separators and punctuation within each line.",
  ],
  [
    "Does the case converter support Unicode and different languages?",
    "It uses JavaScript’s locale-aware casing methods with the browser’s default locale, plus Unicode-aware matching. There is no locale selector. Results can differ from standard Unicode case mapping for languages such as Turkish; scripts without letter case remain unchanged.",
  ],
  [
    "Does the title case converter follow official style guides?",
    "No. It applies a consistent general headline-style rule with a fixed minor-word list; it does not claim AP, APA, MLA or Chicago compliance and may change acronyms or branded casing.",
  ],
  [
    "Can I upload and download text files?",
    "Yes. You can load one plain TXT file and download the current result as converted-text.txt. Input is limited to 1 MiB (1,048,576 UTF-8 bytes), including decoded file content.",
  ],
  [
    "Is my text uploaded or stored?",
    "Conversion and file reading occur in your browser. The entered text and file contents are not uploaded or persisted by this tool, so a refresh can lose them. The site may separately store recent-tool IDs, favorites and theme preferences.",
  ],
] as const;

export function CaseConverterPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const related = tools
    .filter(
      (item) =>
        item.implementationStatus === "operational" &&
        ["word-counter", "remove-duplicate-lines", "text-cleaner"].includes(
          item.id,
        ),
    )
    .sort(
      (a, b) =>
        ["word-counter", "remove-duplicate-lines", "text-cleaner"].indexOf(
          a.id,
        ) -
        ["word-counter", "remove-duplicate-lines", "text-cleaner"].indexOf(
          b.id,
        ),
    );
  return (
    <ToolPageLayout
      tool={tool}
      icon="case"
      heading="Free Online Case Converter"
      description="Convert text between uppercase, lowercase, sentence case, title case and programming naming conventions with our free online case converter. Choose from 12 conversion modes and transform your text privately in your browser."
    >
      <CaseConverterWorkspace />
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Use the Online Case Converter</h2>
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
            <h2>Case Converter Features</h2>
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
            <h2 id="case-conversion-examples">Text Case Conversion Examples</h2>
            <p>
              Each result below is generated by the same conversion utility as
              the workspace.
            </p>
          </div>
          <ScrollableTable
            className="atb case-table"
            labelledBy="case-conversion-examples"
          >
            <table>
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Input</th>
                  <th>Converted result</th>
                </tr>
              </thead>
              <tbody>
                {CASE_MODES.map((mode) => (
                  <tr key={mode.id}>
                    <td>{mode.label}</td>
                    <td>
                      <code>{exampleInput(mode.id)}</code>
                    </td>
                    <td>
                      <code>
                        {convertCase(exampleInput(mode.id), mode.id)}
                      </code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollableTable>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Understanding Text Case and Capitalization</h2>
            <h3>What Is a Case Converter?</h3>
            <p>
              A case converter changes how letters are capitalized without
              requiring you to retype a passage. It is useful when a heading
              arrives in all caps, a draft needs consistent sentence case, or
              source words need to become a programming-style name. This free
              online case converter keeps the original editor unchanged while
              you switch modes, so you can compare results before copying,
              downloading or deliberately using the output as new input.
            </p>
            <p>
              The workspace processes plain text. It does not check grammar,
              infer proper names, preserve rich-text styling or edit the source
              automatically. Standard conversions and programming conversions
              also have different goals: one changes capitalization, while the
              other rebuilds recognized tokens into a naming convention.
            </p>
            <h3>Uppercase vs Lowercase</h3>
            <p>
              UPPERCASE and lowercase use JavaScript’s locale-aware
              toLocaleUpperCase() and toLocaleLowerCase() methods without an
              explicit locale. Unlike toUpperCase() and toLowerCase(), which use
              standard Unicode case mapping, these methods use the browser’s
              default locale. They generally preserve spaces, repeated
              whitespace, tabs, punctuation, numbers and newline separators.
              This makes them practical for an uppercase-to-lowercase correction
              or a lowercase-to-uppercase heading without rebuilding the
              surrounding plain text.
            </p>
            <p>
              Not every writing system has uppercase and lowercase characters.
              The converter has no locale selector, so language-sensitive rules
              such as Turkish dotted and dotless I depend on the browser’s
              default locale behavior. Unicode mappings can also expand text:
              for example, an uppercase German ß can become SS and increase the
              output character count.
            </p>
            <h3>Sentence Case vs Title Case</h3>
            <p>
              Sentence Case lowercases the source, then capitalizes detected
              sentence starts, including a letter after common opening quotes
              or parentheses. Newlines and Unicode sentence punctuation are
              recognized, and common titles such as Dr., Mr., Mrs. and Ms. plus
              single initials are treated conservatively to avoid obvious false
              boundaries. It remains a capitalization rule rather than a
              grammar checker. Abbreviations, initials, proper names, acronyms,
              URLs, email addresses and unusual punctuation can still require
              manual review.
            </p>
            <p>
              Title Case works per line. It capitalizes the first and last
              recognized word and principal words, while a fixed list of minor
              articles, conjunctions and short prepositions—such as “a”, “and”,
              “of” and “the”—may remain lowercase. It is a general,
              deterministic headline style, not AP, APA, MLA or Chicago style.
              Because the line is lowercased first, acronyms, branded spellings
              and proper-name capitalization may change.
            </p>
            <h3>Title Case vs Capitalized Case</h3>
            <p>
              These two options intentionally use different rules. For
              <code> the lord of the rings</code>, Title Case produces
              <code> {convertCase("the lord of the rings", "title")}</code>,
              while Capitalized Case produces
              <code>
                {" "}
                {convertCase("the lord of the rings", "capitalized")}
              </code>
              . Capitalized Case starts every recognized word with an uppercase
              letter, including minor words. Contractions remain one recognized
              word, while hyphenated components are handled separately.
            </p>
            <p>
              Alternating Case is another literal transformation. It starts
              lowercase and alternates across cased Unicode code points; spaces,
              numbers, punctuation and emoji do not advance or reset the
              sequence. Inverse Case switches the existing case of each cased
              code point. Unicode expansions mean applying Inverse Case twice
              is not guaranteed to reproduce every original string.
            </p>
            <h3>Programming Naming Conventions</h3>
            <p>
              The programming modes create camelCase, PascalCase, snake_case,
              kebab-case and CONSTANT_CASE. Tokenization recognizes spaces,
              underscores, hyphens and other separators, existing lower-to-upper
              transitions, and common acronym boundaries such as the split in
              XMLHttpRequest. Apostrophes are removed; remaining punctuation,
              separators and emoji are discarded within each line. Recognized
              Unicode letters, combining marks and numbers are retained.
            </p>
            <p>
              Rebuilding tokens is intentionally lossy. Acronyms are normalized,
              repeated separators collapse, and an input beginning with digits
              still produces an output beginning with digits. Reserved words,
              leading numbers, Unicode identifiers and language-specific naming
              rules therefore need developer review. Kebab case here is a
              naming format, not a replacement for the dedicated URL Slug
              Generator.
            </p>
            <h3>Unicode and Formatting Limitations</h3>
            <p>
              Input and output statistics are calculated independently. Word
              counts use <code>Intl.Segmenter</code> when available and a
              Unicode-aware regular-expression fallback otherwise. Character
              counts measure Unicode code points—not UTF-16 units, UTF-8 bytes
              or user-perceived grapheme clusters. Line counts measure logical
              newline-separated segments rather than visually wrapped lines.
              Conversion may change any of these totals.
            </p>
            <p>
              Standard capitalization modes generally preserve plain-text
              punctuation and spacing. Preserve Line Breaks retains LF, CRLF
              and CR separators in the conversion utility; disabling it joins
              standard-mode lines and surrounding whitespace with one space.
              Programming modes preserve line boundaries but intentionally
              normalize content inside each line. Browser textareas or file
              decoding can still normalize input before conversion, so this is
              not a byte-for-byte document preservation feature.
            </p>
            <p>
              Conversion, statistics, TXT reading and TXT downloading occur in
              the browser. The entered text and uploaded contents are not sent
              to a SpiffyTool processing server or saved by this tool. Refreshing
              the page can lose the current work. Recent-tool IDs, favorites
              and theme preferences are separate browser preferences and may be
              stored locally.
            </p>
            <div className="callout">
              <Icon name="info" size={20} />
              <p>
                Input is limited to 1 MiB (1,048,576 UTF-8 bytes). Case mapping
                may create a larger output; that output can still be copied or
                downloaded, but it cannot replace the input if it exceeds the
                limit.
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
            <h2>Case Converter FAQs</h2>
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
            <span className="mono-d category-mono-right">aA</span>
            <h2>Discover More Text Tools</h2>
            <p>
              Discover free utilities that simplify writing, formatting and
              everyday text processing.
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
