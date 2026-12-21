"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { usePreferences } from "@/components/providers/app-providers";
import { categories, categoryMap, tools } from "@/data/tools";
import type { CategoryId, Tool } from "@/types/tool";
import { DesignFooter, DesignHeader } from "@/components/design/site-shell";
import { Icon, type IconName } from "@/components/design/icon";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";

export const categoryIcons: Record<CategoryId, IconName> = {
  developer: "code",
  text: "type",
  seo: "search",
  image: "image",
  pdf: "file",
  calculators: "calc",
};
const popularIds = [
  "json-formatter",
  "word-counter",
  "css-minifier",
  "meta-tag-generator",
  "case-converter",
  "url-slug-generator",
  "image-compressor",
  "pdf-merger",
];
const operationalTools = tools.filter(
  (tool) => tool.implementationStatus === "operational",
);

const homeCategoryDescriptions: Record<CategoryId, string> = {
  developer:
    "Format and validate JSON, beautify HTML, and minify CSS with browser-based developer utilities.",
  text: "Count words, change text case, remove duplicate lines, and clean up unwanted formatting.",
  seo: "Generate meta tags, create SEO-friendly URL slugs, and prepare social sharing tags.",
  image:
    "Compress JPG, PNG, and WebP images, with quality and target file-size options for JPG and WebP.",
  pdf: "Combine PDF files, reorder documents, select pages, and rotate pages before merging.",
  calculators:
    "Calculate date differences, count business days, and add or subtract time from a date.",
};

const faqs = [
  [
    "What is SpiffyTool?",
    "SpiffyTool is a collection of free browser-based online tools for code, text, SEO, images, PDFs, and date calculations.",
  ],
  [
    "Are SpiffyTool tools free to use?",
    "Yes. You can use all currently available tools without paying for a subscription.",
  ],
  [
    "Do I need to create an account?",
    "No. Open any available tool and start using it without registering or signing in.",
  ],
  [
    "What types of online tools are available?",
    "Format JSON with Developer Tools, count words with Text Tools, or create meta tags with SEO Tools. Image Tools includes an image compressor, PDF Tools includes a PDF merger, and Calculators includes a date difference calculator.",
  ],
  [
    "Are my files and text uploaded to a server?",
    "The current tools process supported files and text locally in your browser. Loading the site still sends normal web requests, which the hosting provider may log.",
  ],
  [
    "Are there file-size or input limits?",
    "Yes. Limits vary with the tool, input format, and browser resources. Open the tool you want to use for its supported formats, file sizes, and any batch limits.",
  ],
  [
    "Can I use SpiffyTool on my phone?",
    "Yes. SpiffyTool works in browsers on phones, tablets, and computers. Processing large files may depend on the memory available on your device and your browser's capabilities.",
  ],
  [
    "Do I need to install any software?",
    "No. Open SpiffyTool in a supported browser to use the tools without installing a separate app or extension.",
  ],
] as const;

const detailedToolIcons: Partial<Record<Tool["iconKey"], IconName>> = {
  Layers: "layers",
  Braces: "braces",
  CodeXml: "html",
  Minimize2: "min",
  Binary: "bin",
  Link: "link",
  Hash: "hash",
  CaseSensitive: "case",
  CopyMinus: "copy",
  Sparkles: "spark",
  AlignLeft: "align",
  Tags: "tag",
  ChartNoAxesColumnIncreasing: "bar",
  Route: "route",
  Bot: "bot",
  Share2: "share",
};

export function ExactToolCard({
  tool,
  detailedIcon = false,
  contextualLinkName = false,
  showGroup = false,
}: {
  tool: Tool;
  detailedIcon?: boolean;
  contextualLinkName?: boolean;
  showGroup?: boolean;
}) {
  const { favorites, toggleFavorite } = usePreferences();
  const category = categoryMap[tool.category];
  const favorite = favorites.includes(tool.id);
  return (
    <article
      className="tc"
      style={{ "--c": category.color } as React.CSSProperties}
    >
      <div className="top">
        <span className="cico">
          <Icon
            name={
              detailedIcon
                ? (detailedToolIcons[tool.iconKey] ??
                  categoryIcons[tool.category])
                : tool.iconKey === "Link" || tool.iconKey === "Braces"
                  ? (detailedToolIcons[tool.iconKey] ??
                    categoryIcons[tool.category])
                  : categoryIcons[tool.category]
            }
          />
        </span>
        <button
          className="fav"
          aria-pressed={favorite}
          aria-label={`Favorite ${tool.name}`}
          onClick={() => toggleFavorite(tool.id)}
        >
          <Icon name="heart" size={18} />
        </button>
      </div>
      <h3>
        {tool.implementationStatus === "operational" ? (
          <Link className="tool-heading-link" href={`/tools/${tool.slug}`}>
            {tool.name}
          </Link>
        ) : (
          tool.name
        )}
      </h3>
      <p>{tool.shortDescription}</p>
      <span className="cat">{showGroup && tool.group ? tool.group : category.shortName + " Tools"}</span>
      {tool.implementationStatus === "operational" ? (
        <Link
          className="use"
          href={`/tools/${tool.slug}`}
          aria-label={contextualLinkName ? `Use Tool: ${tool.name}` : undefined}
        >
          Use Tool <Icon name="arrow" size={16} />
        </Link>
      ) : (
        <span
          className="use unavailable"
          aria-label={`${tool.name} is not yet available`}
        >
          Coming Soon
        </span>
      )}
    </article>
  );
}

function CategoryBento() {
  return (
    <div className="bento">
      {categories.map((category) => {
        const count = operationalTools.filter(
          (tool) => tool.category === category.id,
        ).length;
        const sizes: Record<CategoryId, React.CSSProperties> = {
          developer: { gridColumn: "span 3", gridRow: "span 2" },
          text: { gridColumn: "span 3" },
          seo: { gridColumn: "span 3" },
          image: { gridColumn: "span 2" },
          pdf: { gridColumn: "span 2" },
          calculators: { gridColumn: "span 2" },
        };
        const content = (
          <>
            <span className="wm">
              <Icon name={categoryIcons[category.id]} size={96} />
            </span>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                zIndex: 1,
              }}
            >
              <span className="cico">
                <Icon name={categoryIcons[category.id]} size={22} />
              </span>
              {!category.active && <span className="soon">Coming Soon</span>}
            </div>
            <h3 style={{ zIndex: 1 }}>{category.name}</h3>
            <p style={{ zIndex: 1 }}>{homeCategoryDescriptions[category.id]}</p>
            {category.id === "developer" && (
              <pre className="code">
                <b>{"{"}</b>
                {`\n  "tool": `}
                <b>&quot;json&quot;</b>
                {`,\n  "indent": 2\n`}
                <b>{"}"}</b>
              </pre>
            )}
            {category.id === "text" && (
              <>
                <div className="bars">
                  <i />
                  <i style={{ width: "90%" }} />
                  <i style={{ width: "70%" }} />
                </div>
                <span
                  className="mini"
                  style={{
                    alignSelf: "flex-start",
                    zIndex: 1,
                    fontFamily: "var(--mf)",
                  }}
                >
                  128 words
                </span>
              </>
            )}
            {category.id === "seo" && (
              <div className="bars">
                <i style={{ width: "55%" }} />
                <i />
                <i style={{ width: "80%" }} />
              </div>
            )}
            {category.active && (
              <span className="go">
                Browse {count} {count === 1 ? "tool" : "tools"}{" "}
                <Icon name="arrow" size={18} />
              </span>
            )}
          </>
        );
        const style = {
          "--c": category.color,
          ...sizes[category.id],
        } as React.CSSProperties;
        return (
          <Link
            href={`/tools/category/${category.id}`}
            className={`bc ${category.active ? "" : "off"}`}
            style={style}
            key={category.id}
          >
            {content}
          </Link>
        );
      })}
    </div>
  );
}

export function ReactHomePage({ guides }: { guides: ReactNode }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | CategoryId>("all");
  const [openFaq, setOpenFaq] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const shown =
    filter === "all"
      ? operationalTools
      : operationalTools.filter((tool) => tool.category === filter);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.shiftKey ||
        !(event.ctrlKey || event.metaKey) ||
        event.key.toLowerCase() !== "k" ||
        document.querySelector("dialog[open]") ||
        !searchRef.current
      )
        return;

      event.preventDefault();
      searchRef.current.focus();
    }

    document.addEventListener("keydown", focusSearch);
    return () => document.removeEventListener("keydown", focusSearch);
  }, []);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const search = query.trim();
    router.push(`/tools${search ? `?q=${encodeURIComponent(search)}` : ""}`);
  };
  return (
    <div className="page-home">
      <DesignHeader />
      <main id="main-content" tabIndex={-1}>
        <section className="hero" id="home">
          <div
            className="fl"
            style={
              { "--c": "#4F46E5", left: "9%", top: 90 } as React.CSSProperties
            }
          >
            <Icon name="code" size={22} />
          </div>
          <div
            className="fl"
            style={
              {
                "--c": "#9333EA",
                left: "16%",
                top: 300,
                animationDelay: "-2s",
              } as React.CSSProperties
            }
          >
            <Icon name="type" size={22} />
          </div>
          <div
            className="fl"
            style={
              {
                "--c": "#059669",
                right: "10%",
                top: 110,
                animationDelay: "-1s",
              } as React.CSSProperties
            }
          >
            <Icon name="search" size={22} />
          </div>
          <div
            className="fl"
            style={
              {
                "--c": "#0284C7",
                right: "17%",
                top: 310,
                animationDelay: "-3s",
              } as React.CSSProperties
            }
          >
            <Icon name="calc" size={22} />
          </div>
          <div className="wrap">
            <span className="eyebrow">
              <Icon name="zap" size={14} />
              Your Browser-Based Toolkit
            </span>
            <h1>
              Free Online Tools <br />
              <span className="gt">for Everyday Tasks</span>
            </h1>
            <p className="lead">
              SpiffyTool brings free online tools together in one place. Format
              code, clean up text, create SEO tags, compress images, merge PDF
              files, and calculate the time between dates directly in your
              browser.
            </p>
            <form className="sw" onSubmit={submit}>
              <div className="sb">
                <span style={{ color: "var(--m)", display: "flex" }}>
                  <Icon name="search" size={22} />
                </span>
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  type="text"
                  placeholder="Search for a tool..."
                  autoComplete="off"
                  aria-label="Search for a tool"
                />
                <kbd>Ctrl + K</kbd>
                <button type="submit" className="btn pr" aria-label="Search">
                  <span>Search</span>
                  <Icon name="arrow" size={16} />
                </button>
              </div>
            </form>
            <div className="pop">
              <span>Popular:</span>
              {[
                "JSON Formatter",
                "Word Counter",
                "Meta Tag Generator",
                "CSS Minifier",
              ].map((name) => (
                <button
                  className="chip"
                  key={name}
                  onClick={() =>
                    router.push(`/tools?q=${encodeURIComponent(name)}`)
                  }
                >
                  {name}
                </button>
              ))}
            </div>
            <div className="trust">
              {["Free to Use", "No Registration", "Runs in Your Browser"].map(
                (label) => (
                  <span key={label}>
                    <Icon name="check" size={16} />
                    {label}
                  </span>
                ),
              )}
            </div>
          </div>
        </section>
        <section id="categories" style={{ paddingTop: 24 }}>
          <div className="wrap">
            <div className="sh">
              <h2>Browse Tools by Category</h2>
              <p>
                Find the right tool for your task, from formatting code and
                editing text to working with images, PDFs, and dates.
              </p>
            </div>
            <CategoryBento />
          </div>
        </section>
        <section id="popular" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="sh">
              <h2>Popular Online Tools</h2>
              <p>
                Start with these tools to format data, prepare a page for
                publishing, or get a file ready to share.
              </p>
            </div>
            <div className="tg">
              {popularIds.map((id) => {
                const tool = operationalTools.find((item) => item.id === id);
                return (
                  tool && (
                    <ExactToolCard tool={tool} contextualLinkName key={id} />
                  )
                );
              })}
            </div>
          </div>
        </section>
        <section
          id="all"
          style={{
            background: "var(--card)",
            borderBlock: "1px solid var(--bd)",
          }}
        >
          <div className="wrap">
            <div className="sh">
              <h2>Explore Our Online Toolkit</h2>
            </div>
            <div
              className="tabs home-tool-filters"
              role="group"
              aria-label="Filter tools by category"
            >
              {[
                { id: "all" as const, shortName: "All Tools" },
                ...categories,
              ].map(({ id, shortName }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filter === id}
                  aria-controls="home-tool-results"
                  onClick={() => setFilter(id)}
                >
                  {shortName}
                </button>
              ))}
            </div>
            <div className="rg" id="home-tool-results">
              {shown.map((tool) => {
                const category = categoryMap[tool.category];
                return (
                  <Link
                    className="rw"
                    href={`/tools/${tool.slug}`}
                    style={{ "--c": category.color } as React.CSSProperties}
                    key={tool.id}
                  >
                    <span className="cico">
                      <Icon name={categoryIcons[tool.category]} />
                    </span>
                    <div>
                      <div className="n">{tool.name}</div>
                      <span className="cat">{category.shortName}</span>
                    </div>
                    <Icon name="arrow" size={16} />
                  </Link>
                );
              })}
            </div>
            <div style={{ textAlign: "center", marginTop: 40 }}>
              <Link href="/tools" className="btn">
                View All Tools
              </Link>
            </div>
          </div>
        </section>
        <section id="about">
          <div className="wrap">
            <div className="sh">
              <h2>Why Use SpiffyTool?</h2>
            </div>
            <div className="fx">
              {[
                [
                  "gift",
                  "Free to Use",
                  "Use any available tool without paying for a subscription.",
                ],
                [
                  "shield",
                  "Browser-Based Processing",
                  "The tools process supported inputs and files on your device. The site still makes normal web requests to load pages and assets.",
                ],
                [
                  "user",
                  "No Account Required",
                  "Open a tool and get started without signing in or creating a profile.",
                ],
                [
                  "zap",
                  "Simple, Focused Tools",
                  "Pick a tool for the task at hand. For example, the Image Compressor lets you adjust quality before you download an image to share elsewhere.",
                ],
              ].map(([icon, title, copy]) => (
                <div className="ft" key={title}>
                  <div className="ti">
                    <Icon name={icon as IconName} size={26} />
                  </div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section id="how" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="sh c">
              <h2>How to Use SpiffyTool</h2>
            </div>
            <div className="steps">
              {[
                [
                  "cursor",
                  "Choose a Tool",
                  "Search for a specific utility or browse the categories. For a list with repeated entries, try Remove Duplicate Lines under Text Tools.",
                ],
                [
                  "edit",
                  "Enter Your Data",
                  "Paste text or code, select a supported file, or enter the values your chosen tool needs. Check the tool for supported formats and limits.",
                ],
                [
                  "check",
                  "Get Your Results",
                  "Run the tool if needed, then review the output. Copy it to your clipboard or download it when that option is available.",
                ],
              ].map(([icon, title, copy], index) => (
                <div className="st" key={title}>
                  <div className="nm">
                    <Icon name={icon as IconName} size={28} />
                    <b>0{index + 1}</b>
                  </div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        {guides}
        <section id="faq" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="sh c">
              <JsonLd data={buildFaqPageSchema(faqs)} />
              <h2>Frequently Asked Questions</h2>
            </div>
            <div className="faq">
              {faqs.map(([question, answer], index) => (
                <div
                  className={`qi ${openFaq === index ? "open" : ""}`}
                  key={question}
                >
                  <button
                    aria-expanded={openFaq === index}
                    aria-controls={`home-faq-answer-${index}`}
                    onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                  >
                    {question}
                    <Icon name="plus" size={20} />
                  </button>
                  <p className="qa" id={`home-faq-answer-${index}`}>
                    {answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section style={{ padding: 0 }}>
          <div className="wrap">
            <div className="cta">
              <h2>Find the Right Tool for Your Next Task</h2>
              <p>
                Explore SpiffyTool&apos;s collection of free online tools and
                choose the utility that fits your task.
              </p>
              <Link href="/tools" className="btn w">
                Explore All Tools
              </Link>
              <Link href="/contact?inquiry=suggest-a-tool" className="sl">
                Suggest a Tool
              </Link>
            </div>
          </div>
        </section>
      </main>
      <DesignFooter />
    </div>
  );
}
