"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/design/icon";
import { JsonLd } from "@/components/seo/json-ld";
import { ScrollableTable } from "@/components/tools/scrollable-table";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { tools } from "@/data/tools";
import { ExactToolCard } from "@/features/home/react-home-page";
import {
  analyzeText,
  estimateDurationSeconds,
  formatDuration,
  getKeywordFrequency,
  READING_WORDS_PER_MINUTE,
  SPEAKING_WORDS_PER_MINUTE,
} from "@/lib/text/word-counter";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";
import { WordCounterWorkspace } from "./word-counter-workspace";

const tool = tools.find((item) => item.slug === "word-counter")!;
const steps: Array<[IconName, string, string]> = [
  [
    "edit",
    "Enter or Paste Your Text",
    "Type in the editor or use the paste control to replace it with clipboard text.",
  ],
  [
    "upload",
    "Upload a Text File",
    "Open one plain TXT file up to 1 MiB. Its decoded content is checked again before analysis.",
  ],
  [
    "bar",
    "Review Your Text Statistics",
    "Check live counts, timing estimates, averages, unique words and keyword frequency.",
  ],
  [
    "download",
    "Copy or Download Your Text",
    "Copy the current text or download the original content as a UTF-8 TXT file.",
  ],
];
const features: Array<[IconName, string, string]> = [
  [
    "hash",
    "Word and Character Counter",
    "Count segmented words and Unicode code points, both with and without whitespace.",
  ],
  [
    "list",
    "Sentence and Paragraph Counter",
    "Review estimated sentence boundaries, blank-line paragraphs and logical lines.",
  ],
  [
    "clock",
    "Reading and Speaking Time",
    "Estimate reading at 200 WPM and speaking at 130 WPM, rounded up by the second.",
  ],
  [
    "edit",
    "Detailed Text Statistics",
    "See unique words, the longest word and average word and sentence lengths.",
  ],
  [
    "bar",
    "Keyword Frequency Analysis",
    "Review the top 10 case-insensitive single words with frequency and density percentages.",
  ],
  [
    "shieldCheck",
    "Private Browser-side Processing",
    "Analyze typed, pasted and uploaded text locally without sending its contents to a server.",
  ],
];

const exampleText =
  "Clear writing helps readers find useful ideas quickly. A focused draft saves time and makes every revision easier.\n\nWriters can review the word count, compare sentence length, and remove repeated phrases before publishing.";
const exampleAnalysis = analyzeText(exampleText);
const exampleKeywords = getKeywordFrequency(exampleAnalysis.words, true, 3);
const comparisonCounts = [100, 500, 1000, 1500, 2000];

const faqs = [
  [
    "What is a word counter?",
    "A word counter analyzes text and reports the number of word-like segments. This tool also reports Unicode code-point characters, sentences, blank-line paragraphs, logical lines, timing estimates and keyword frequency.",
  ],
  [
    "How do I count words online for free?",
    "Type or paste text into the editor, or upload one plain TXT file. The automatically updating word count appears above the editor, with no registration required.",
  ],
  [
    "What is the difference between word count and character count?",
    "Word count measures word-like segments. Character count measures Unicode code points, including letters, punctuation, symbols and whitespace; it is not a grapheme-cluster or byte count.",
  ],
  [
    "Does the character counter include spaces?",
    "The Characters total includes whitespace. Characters Without Whitespace excludes spaces, tabs, newlines, non-breaking spaces and other characters matched by JavaScript whitespace rules.",
  ],
  [
    "How does the sentence counter work?",
    "It uses browser sentence segmentation where available, with a punctuation-based fallback and conservative handling for common titles and initial sequences. Abbreviations, quotations and unusual punctuation can still affect the estimate.",
  ],
  [
    "How does the paragraph counter count paragraphs?",
    "A paragraph is a non-empty text block separated from another block by at least one blank line. A single newline does not begin a new paragraph.",
  ],
  [
    "How is reading time calculated?",
    "Estimated reading seconds equal the word count divided by 200 words per minute, multiplied by 60 and rounded up to the next whole second.",
  ],
  [
    "How is speaking time calculated?",
    "Estimated speaking seconds equal the word count divided by 130 words per minute, multiplied by 60 and rounded up to the next whole second. Actual delivery pace varies.",
  ],
  [
    "How is keyword density calculated?",
    "Each displayed single-word density is its case-insensitive occurrence count divided by the total segmented word count, multiplied by 100 and displayed to one decimal place. Filtering changes the list, not the denominator.",
  ],
  [
    "Does the word counter support different languages?",
    "It recognizes Unicode text and uses the browser's locale-aware segmenter when available. Results can vary by browser for languages without consistent spaces, contractions, hyphens and language-specific punctuation.",
  ],
  [
    "Can I upload and download text files?",
    "Yes. You can open one .txt file and download the current original text as spiffytool-text.txt. Typed, pasted, uploaded and decoded content is limited to 1 MiB (1,048,576 UTF-8 bytes).",
  ],
  [
    "Is my text uploaded or stored?",
    "No. The audited Word Counter processes text in your browser and does not persist its contents. Refreshing can lose your text. Tool IDs, favorites and theme preferences may be stored separately in local storage.",
  ],
] as const;

export function WordCounterPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const related = tools.filter(
    (item) =>
      item.category === "text" &&
      item.id !== tool.id &&
      item.implementationStatus === "operational",
  );

  return (
    <ToolPageLayout
      tool={tool}
      icon="hash"
      heading="Free Online Word Counter"
      description="Count words, characters, sentences and paragraphs instantly with our free online word counter. Analyze reading time, speaking time, unique words and keyword frequency without uploading your text to a server."
    >
      <WordCounterWorkspace />

      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Use the Online Word Counter</h2>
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
            <h2>Word Counter Features</h2>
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
          <div className="edu word-example">
            <h2>Word Count and Text Analysis Example</h2>
            <p>
              Consider this short two-paragraph editing note. The results below
              are generated with the same text-analysis utility used by the live
              workspace, rather than entered independently.
            </p>
            <blockquote>{exampleText}</blockquote>
            <div className="example-stats" aria-label="Example text statistics">
              <span>
                <b>{exampleAnalysis.wordCount}</b> words
              </span>
              <span>
                <b>{exampleAnalysis.characterCount}</b> characters
              </span>
              <span>
                <b>{exampleAnalysis.characterCountNoWhitespace}</b> without
                whitespace
              </span>
              <span>
                <b>{exampleAnalysis.sentenceCount}</b> sentences
              </span>
              <span>
                <b>{exampleAnalysis.paragraphCount}</b> paragraphs
              </span>
              <span>
                <b>{formatDuration(exampleAnalysis.readingTimeSeconds)}</b>{" "}
                reading
              </span>
              <span>
                <b>{formatDuration(exampleAnalysis.speakingTimeSeconds)}</b>{" "}
                speaking
              </span>
            </div>
            <p>
              With the English common-word filter enabled, the leading displayed
              keywords are{" "}
              {exampleKeywords.map((item, index) => (
                <span key={item.word}>
                  {index ? ", " : ""}
                  <strong>{item.word}</strong> ({item.count} occurrence
                  {item.count === 1 ? "" : "s"}, {item.density.toFixed(1)}%)
                </span>
              ))}
              . Results can differ in another counter if it applies different
              rules to punctuation, hyphens or sentence boundaries.
            </p>
          </div>
        </div>
      </section>

      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Understanding Word Count and Text Statistics</h2>

            <h3>What Is a Word Counter?</h3>
            <p>
              A word counter is a practical text-analysis tool for checking
              length and structure while drafting or editing. Students can check
              assignment limits, authors can compare scenes, bloggers can shape
              an article, and speech writers can estimate delivery time. This
              free online word counter combines the primary word count with
              supporting character, sentence, paragraph, line and vocabulary
              statistics in one workspace.
            </p>

            <h3>How Are Words and Characters Counted?</h3>
            <p>
              The primary word-counting algorithm uses{" "}
              <code>Intl.Segmenter</code>
              to select word-like segments. Older runtimes use a Unicode-aware
              fallback that recognizes letters, combining marks and numbers,
              with internal apostrophes and hyphens. Punctuation alone and
              standalone emoji are not words. Numbers can count as words, while
              contractions, hyphenated terms, URLs, email addresses and text in
              languages without space-separated words can be divided differently
              by browsers and other word processors.
            </p>
            <p>
              Character totals count Unicode code points—not UTF-16 storage
              units, UTF-8 bytes or visible grapheme clusters. A standalone
              emoji may be one code point, while a skin-tone modifier, a joined
              emoji sequence or a combining accent adds more. Characters Without
              Whitespace removes spaces, tabs, newlines, non-breaking spaces and
              other JavaScript whitespace. The separate 1 MiB safety limit is
              measured in UTF-8 bytes and therefore does not equal the displayed
              character count.
            </p>

            <h3>How Are Sentences and Paragraphs Counted?</h3>
            <p>
              Sentence estimates use the browser&apos;s sentence segmenter when
              it is available. A conservative post-processing rule joins common
              titles such as “Dr.” to a following name and joins multi-initial
              names. A punctuation heuristic is used as a fallback. This is not
              complete linguistic analysis: abbreviations, initials, decimals,
              quotations, ellipses, unusual punctuation and newline conventions
              can affect the result.
            </p>
            <p>
              Paragraphs are non-empty blocks separated by at least one blank
              line. Pressing Enter once creates another logical line but does
              not create another paragraph under this convention. Lines are
              counted from newline characters, not visual wrapping in the
              editor, and a trailing newline can create an additional empty
              logical line.
            </p>

            <h3 id="reading-and-speaking-times">
              How Are Reading and Speaking Times Calculated?
            </h3>
            <p>
              Reading time uses 200 words per minute and speaking time uses 130.
              Each estimate divides the word count by its fixed speed,
              multiplies by 60 and rounds upward to the next whole second. They
              are planning estimates, not exact durations; topic difficulty,
              pauses, delivery style and reader familiarity all change the real
              time.
            </p>
            <ScrollableTable
              className="table-scroll"
              labelledBy="reading-and-speaking-times"
            >
              <table className="word-time-table">
                <thead>
                  <tr>
                    <th>Word count</th>
                    <th>Reading estimate</th>
                    <th>Speaking estimate</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonCounts.map((count) => (
                    <tr key={count}>
                      <th>{count.toLocaleString()}</th>
                      <td>
                        {formatDuration(
                          estimateDurationSeconds(
                            count,
                            READING_WORDS_PER_MINUTE,
                          ),
                        )}
                      </td>
                      <td>
                        {formatDuration(
                          estimateDurationSeconds(
                            count,
                            SPEAKING_WORDS_PER_MINUTE,
                          ),
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollableTable>

            <h3>Understanding Keyword Frequency and Density</h3>
            <p>
              Keyword analysis lowercases each segmented word and counts
              repeated single words. It sorts by frequency, breaks ties
              alphabetically and displays up to 10 results. Density equals a
              keyword&apos;s occurrences divided by the complete segmented word
              count, multiplied by 100; the interface rounds it to one decimal
              place. The optional filter hides a fixed set of common English
              words and words shorter than three counted characters, but it does
              not change the denominator. Frequency is useful for reviewing
              repetition and emphasis, not a promise of search ranking
              performance.
            </p>

            <h3>Who Can Benefit from a Word Counter?</h3>
            <p>
              Academic writers can monitor an essay or abstract, editors can
              spot unusually long sentences, and content teams can compare
              drafts against a brief. Authors may use paragraph and dialogue
              length to review pacing. SEO professionals can inspect repeated
              terminology without turning density into a target. General users
              can also check application forms, emails, notes and prepared
              remarks before sharing them. When planning an essay, compare{" "}
              <Link href="/blog/how-many-pages-is-1000-words">
                page estimates for 1,000 words at different line spacings
              </Link>. To set a deadline, use your drafting pace to estimate{" "}
              <Link href="/blog/how-long-does-it-take-to-write-1000-words">
                how long it will take to write 1,000 words
              </Link>.
            </p>

            <h3>Counting Accuracy and Limitations</h3>
            <p>
              There is no single universal convention for every language and
              document format. This online word count tool analyzes plain text;
              pasted HTML tags remain text, and it does not interpret DOCX or
              PDF layout. Results may not match Microsoft Word, Google Docs or
              another runtime exactly. For an important limit, use the same
              counter from drafting through submission and review its stated
              convention. If your instructor uses Google Docs, see{" "}
              <Link href="/blog/how-to-check-word-count-in-google-docs">
                how to check word count in Google Docs
              </Link>{" "}
              for just the sections that count toward your limit.
            </p>
            <div className="callout">
              <Icon name="shieldCheck" size={20} />
              <p>
                Text and TXT contents stay in this browser and are not persisted
                by the Word Counter. Refreshing can lose the editor content.
                Tool IDs, favorites and theme preferences may still be stored
                locally as separate application preferences.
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
              Browse All Text Tools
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
            <h2>Word Counter FAQs</h2>
          </div>
          <div className="faq">
            {faqs.map(([question, answer], index) => (
              <div
                className={`qi ${openFaq === index ? "open" : ""}`}
                key={question}
              >
                <button
                  aria-expanded={openFaq === index}
                  aria-controls={`word-counter-faq-${index}`}
                  onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                >
                  {question}
                  <Icon name="plus" size={20} />
                </button>
                <p className="qa" id={`word-counter-faq-${index}`}>
                  {answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="tool-cta">
        <div className="wrap">
          <div className="cta">
            <span className="mono-d category-mono-left">Aa</span>
            <span className="mono-d category-mono-right">#</span>
            <h2>Discover More Text Tools</h2>
            <p>
              Format, clean and transform text with SpiffyTool&apos;s free
              browser-based utilities.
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
