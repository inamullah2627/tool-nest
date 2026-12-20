"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/design/icon";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";
import { tools } from "@/data/tools";
import { ExactToolCard } from "@/features/home/react-home-page";
import { JsonWorkspace } from "./json-workspace";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";

const tool = tools.find((item) => item.slug === "json-formatter")!;
const steps: Array<[IconName, string, string]> = [
  [
    "upload",
    "Paste or Upload JSON",
    "Paste JSON into the editable input or load a local .json file up to 2 MiB.",
  ],
  [
    "sliders",
    "Choose Your Formatting Settings",
    "Select two spaces, four spaces or tabs, then optionally sort object keys or wrap long lines.",
  ],
  [
    "zap",
    "Format, Validate or Minify JSON",
    "Pretty print your data, check its syntax manually or remove unnecessary whitespace.",
  ],
  [
    "download",
    "Copy or Download Your JSON",
    "Copy the read-only result to your clipboard or download it as formatted.json.",
  ],
];
const features: Array<[IconName, string, string]> = [
  [
    "spark",
    "JSON Beautifier and Pretty Print",
    "Turn compact JSON into readable, consistently indented output.",
  ],
  [
    "shieldCheck",
    "JSON Validator and Syntax Checker",
    "Run a manual syntax check and see an error location when the browser provides one.",
  ],
  ["min", "JSON Minifier", "Remove whitespace to create compact JSON output."],
  [
    "share",
    "Interactive JSON Tree Viewer",
    "Explore nested data with per-node, Expand All and Collapse All controls.",
  ],
  [
    "sliders",
    "JSON Key Sorting",
    "Sort object keys recursively while preserving array element order.",
  ],
  [
    "shieldCheck",
    "Private Browser-side Processing",
    "Process JSON in a browser Web Worker without uploading the entered data.",
  ],
];
const faqs = [
  [
    "What is a JSON formatter?",
    "A JSON formatter parses JSON and serializes it with consistent indentation and line breaks. SpiffyTool can also normalize number or escape representations, and optional key sorting changes object property order.",
  ],
  [
    "How do I format JSON online for free?",
    "Paste JSON into the input editor or load a .json file, choose your indentation, then select Format JSON. No registration is required.",
  ],
  [
    "What is the difference between formatting and minifying JSON?",
    "Formatting adds indentation and line breaks. Minifying removes unnecessary whitespace. Both represent the same data.",
  ],
  [
    "How can I check if my JSON is valid?",
    "Select Validate JSON to run a manual syntax check. Invalid syntax produces a parser message and a line and column only when a reliable location is available.",
  ],
  [
    "Can I upload and format a JSON file?",
    "Yes. Load a local .json file up to 2 MiB (2,097,152 UTF-8 bytes), then format, validate or minify it in your browser.",
  ],
  [
    "Is my JSON data uploaded or stored?",
    "The formatter processes entered JSON in a browser Web Worker. It does not send or persist that JSON; SpiffyTool may store recent-tool and favorite-tool IDs locally.",
  ],
  [
    "What is the maximum JSON file size supported?",
    "The input limit is 2 MiB, equal to 2,097,152 UTF-8 bytes. JSON nested beyond 256 levels is also rejected.",
  ],
  [
    "Can I view JSON in a collapsible tree structure?",
    "Yes. After successful processing, choose Tree to explore objects and arrays and use individual toggles, Expand All or Collapse All.",
  ],
  [
    "Does the JSON formatter preserve large numbers and duplicate keys?",
    "It rejects duplicate object keys, unsafe integers and certain high-precision numbers instead of silently overwriting or rounding them. Quote large identifiers when every digit must be retained.",
  ],
] as const;

export function JsonFormatterPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const related = tools.filter(
    (item) =>
      item.category === "developer" &&
      item.id !== tool.id &&
      item.implementationStatus === "operational",
  );
  return (
    <ToolPageLayout
      tool={tool}
      icon="braces"
      heading="JSON Formatter & Validator"
      description="Paste your JSON to make it easier to read and spot mistakes. To protect your data, the formatter rejects repeated keys in the same object and whole numbers too large to store safely. Put long IDs in quotes to keep every digit."
    >
      <JsonWorkspace />
      <section className="tool-section">
        <div className="wrap">
          <div className="sh c">
            <h2>How to Format JSON Online</h2>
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
            <h2>JSON Formatter Features</h2>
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
            <h2>JSON Formatting Before and After</h2>
          </div>
          <div className="cmp">
            <CodeExample
              title="Before Formatting"
              code={
                '{"service":"catalog","active":true,"limits":{"files":5,"formats":["JSON","CSV"]}}'
              }
            />
            <CodeExample
              title="After Formatting"
              code={
                '{\n  "service": "catalog",\n  "active": true,\n  "limits": {\n    "files": 5,\n    "formats": [\n      "JSON",\n      "CSV"\n    ]\n  }\n}'
              }
            />
          </div>
          <p className="comparison-copy">
            Pretty printing makes nested objects and arrays easier to scan.
            Parsing and serialization may normalize numeric representations and
            JSON escaping. If Sort Keys is enabled, object property order also
            changes; array element order is preserved.
          </p>
        </div>
      </section>
      <section className="tool-section">
        <div className="wrap">
          <div className="edu">
            <h2>Understanding JSON Formatting</h2>
            <h3>What Is a JSON Formatter?</h3>
            <p>
              A JSON formatter parses JavaScript Object Notation and serializes
              it into a consistent, readable layout. This online JSON formatter
              can pretty print compact API responses with two spaces, four
              spaces or tabs. The read-only result includes line numbers and
              syntax highlighting, while the original input stays available for
              correction if processing fails. If you work in VS Code, see how to{" "}
              <Link href="/blog/how-to-format-json-in-vscode">
                format JSON in the editor
              </Link>.
            </p>
            <h3>What Is JSON?</h3>
            <p>
              JSON is a lightweight text format for structured data. It supports
              objects, arrays, strings, numbers, booleans and null. Strings and
              property names must use double quotes. Developers commonly use
              JSON in REST and GraphQL responses, configuration files, browser
              storage and communication between services because the same data
              model is supported across many programming languages.
            </p>
            <h3>Formatting, Minification and Validation</h3>
            <p>
              Formatting adds whitespace for readability, minification removes
              it for compact delivery, and validation checks whether the text
              follows JSON grammar. SpiffyTool validation is manual: choose
              Validate JSON when you are ready to check the input. Formatting
              and minification also require valid syntax before output is
              produced. None of these actions performs JSON Schema validation or
              automatically repairs malformed input.
            </p>
            <p>
              Use pretty-printed output during debugging and code review, then
              use the JSON minifier when compact text is more convenient for a
              request body or fixture. The JSON key sorter recursively orders
              object properties for easier comparison, but intentionally leaves
              array elements in their original sequence.
            </p>
            <h3>Common JSON Syntax Errors</h3>
            <p>
              Frequent errors include a trailing comma after the final property,
              a property name without double quotation marks, mismatched braces
              or brackets, and JavaScript-only values such as undefined, NaN or
              single-quoted strings. Valid literals are lowercase true, false
              and null. When the browser supplies a reliable parser position,
              the syntax checker reports its line and column; otherwise it shows
              the parser message without inventing a location.
            </p>
            <h3>Numeric Precision and Duplicate Keys</h3>
            <p>
              JavaScript numbers use IEEE-754 precision. This tool rejects
              integers outside the safe range, certain numbers with more than 15
              significant digits and duplicate object keys instead of silently
              rounding or overwriting data. These are SpiffyTool data-safety
              restrictions, not additional rules in the JSON specification.
              Represent large identifiers or exact decimal text as quoted
              strings when every character must be retained.
            </p>
            <p>
              Files and pasted input are limited to 2 MiB, equal to 2,097,152
              UTF-8 bytes, and nesting is limited to 256 levels. Processing runs
              in a dedicated browser Web Worker so a supported document does not
              need to be submitted to a server. The entered JSON is not
              persisted by this formatter, although SpiffyTool can store
              recent-tool and favorite-tool identifiers locally.
            </p>
            <div className="callout">
              <Icon name="alert" size={20} />
              <p>
                JSON is parsed as data only. It is never evaluated or executed
                as JavaScript.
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
            <h2>JSON Formatter FAQs</h2>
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
              Explore free utilities designed to simplify your everyday
              development workflow.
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
