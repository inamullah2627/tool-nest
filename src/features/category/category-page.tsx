"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DesignFooter, DesignHeader } from "@/components/design/site-shell";
import { Icon, type IconName } from "@/components/design/icon";
import { usePreferences } from "@/components/providers/app-providers";
import { categories, categoryMap, liveTools as tools } from "@/data/tools";
import type { Tool } from "@/types/tool";
import { categoryConfigs } from "./category-config";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";

const categoryIcons = {
  developer: "code",
  text: "type",
  seo: "search",
  image: "image",
  pdf: "file",
  calculators: "calc",
} as const;
const toolIcons: Record<string, IconName> = {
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
  Maximize2: "maximize",
  Crop: "crop",
  Image: "image",
  Repeat2: "repeat",
  Layers: "layers",
  Scissors: "scissors",
  FileText: "file",
  LayoutGrid: "grid",
  CalendarDays: "calendar",
  Heart: "heart",
  Percent: "percent",
  Wallet: "wallet",
  Clock3: "clock",
};

type CategoryTool = Pick<
  Tool,
  "id" | "slug" | "name" | "shortDescription" | "category" | "iconKey" | "group"
> & { implementationStatus?: Tool["implementationStatus"] };

const isOperational = (tool: CategoryTool) =>
  tool.implementationStatus === "operational";

const toolCount = (count: number, qualifier = "") =>
  `${count} ${qualifier}${count === 1 ? "tool" : "tools"}`;

function ResultCount({ count }: { count: number }) {
  const message = `${toolCount(count)} shown`;
  const [announcement, setAnnouncement] = useState(message);

  useEffect(() => {
    const timer = window.setTimeout(() => setAnnouncement(message), 350);
    return () => window.clearTimeout(timer);
  }, [message]);

  return (
    <>
      <span>{message}</span>
      <div className="sr-only" role="status" aria-atomic="true">
        {announcement}
      </div>
    </>
  );
}

export function CategoryPage({ slug }: { slug: keyof typeof categoryConfigs }) {
  const config = categoryConfigs[slug];
  const category = categoryMap[slug];
  const { favorites, toggleFavorite } = usePreferences();
  const directoryHeading = useRef<HTMLHeadingElement>(null);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const [sort, setSort] = useState("recommended");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [openFaq, setOpenFaq] = useState(0);
  const source: CategoryTool[] = tools.filter((tool) => tool.category === slug);
  const cardDescription = (tool: CategoryTool) =>
    config.cardDescriptions?.[tool.slug] ?? tool.shortDescription;
  const available = config.comingSoon ? 0 : source.filter(isOperational).length;
  const upcoming = source.length - available;
  const term = query.trim().toLowerCase();
  const filtered = source.filter(
    (tool) =>
      (group === "all" || tool.group === group) &&
      (!term ||
        `${tool.name} ${cardDescription(tool)} ${tool.group}`
          .toLowerCase()
          .includes(term)),
  );
  if (sort !== "recommended") {
    filtered.sort(
      (a, b) => a.name.localeCompare(b.name) * (sort === "az" ? 1 : -1),
    );
  }

  return (
    <div
      className="cpg"
      style={{ "--c": category.color } as React.CSSProperties}
    >
      <DesignHeader />
      <main id="main-content" tabIndex={-1}>
        <section className="hero ph category-hero">
          <div className="wrap">
            <nav className="bcr" aria-label="Breadcrumb">
              <Link href="/">
                <Icon name="home" size={14} />
                Home
              </Link>
              <Icon name="chev" size={14} />
              <Link href="/tools">All Tools</Link>
              <Icon name="chev" size={14} />
              <span aria-current="page">{category.name}</span>
            </nav>
            <div className="cg">
              <div>
                <span className="cico cbig">
                  <Icon name={categoryIcons[slug]} size={28} />
                </span>
                <div>
                  <span className="eyebrow">
                    <Icon
                      name={
                        config.comingSoon ? categoryIcons[slug] : "terminal"
                      }
                      size={14}
                    />
                    {config.label}
                  </span>
                  {config.comingSoon && (
                    <span className="soon category-soon">Coming Soon</span>
                  )}
                </div>
                <h1>{config.heading}</h1>
                <p className="lead">{config.lead}</p>
                {config.leadDetail && <p>{config.leadDetail}</p>}
                <a
                  className="btn pr"
                  href="#category-directory"
                  onClick={(event) => {
                    if (
                      !event.metaKey &&
                      !event.ctrlKey &&
                      !event.shiftKey &&
                      !event.altKey
                    ) {
                      directoryHeading.current?.focus({ preventScroll: true });
                    }
                  }}
                >
                  {config.button}
                  <Icon name="arrow" size={16} />
                </a>
                <div className="trust category-trust">
                  {(config.comingSoon
                    ? ["Coming Soon", "Planned Utilities", "Not Yet Available"]
                    : [
                        "Free to Use",
                        "No Registration",
                        config.browserLabel ?? "Browser-Based Utilities",
                      ]
                  ).map((item) => (
                    <span key={item}>
                      <Icon name="check" size={16} />
                      {item}
                    </span>
                  ))}
                  {!config.comingSoon && (
                    <span className="mini">
                      {toolCount(available, "available ")}
                    </span>
                  )}
                  {upcoming > 0 && (
                    <span className="mini">{upcoming} coming soon</span>
                  )}
                </div>
              </div>
              <CategoryPreview kind={config.preview} />
            </div>
          </div>
        </section>

        <section
          className="category-directory"
          aria-labelledby="category-directory"
        >
          <div className="wrap">
            <div className="sh">
              <h2 id="category-directory" ref={directoryHeading} tabIndex={-1}>
                {config.exploreHeading ?? `Explore ${category.shortName} Tools`}
              </h2>
              <p>{config.exploreText}</p>
            </div>
            <div className="ctb">
              <div className="sb">
                <Icon name="search" size={20} />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={
                    config.searchPlaceholder ??
                    `Search ${category.shortName.toLowerCase()} tools...`
                  }
                  aria-label={`Search ${category.name}`}
                />
                {query && (
                  <button
                    className="ib"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                  >
                    <Icon name="x" size={18} />
                  </button>
                )}
              </div>
              <select
                className="sel"
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                aria-label="Sort tools"
              >
                <option value="recommended">Recommended</option>
                <option value="az">Name: A–Z</option>
                <option value="za">Name: Z–A</option>
              </select>
              <div className="vt">
                <button
                  aria-label="Grid view"
                  aria-pressed={view === "grid"}
                  onClick={() => setView("grid")}
                >
                  <Icon name="grid" size={18} />
                </button>
                <button
                  aria-label="List view"
                  aria-pressed={view === "list"}
                  onClick={() => setView("list")}
                >
                  <Icon name="list" size={18} />
                </button>
              </div>
            </div>
            <div className="ctr">
              <div
                className="tabs ctabs"
                role="group"
                aria-label="Filter by tool type"
              >
                {[
                  "all",
                  ...config.groups.filter((group) =>
                    source.some((tool) => tool.group === group),
                  ),
                ].map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={group === item}
                    onClick={() => setGroup(item)}
                  >
                    {item === "all" ? "All Tools" : item}
                  </button>
                ))}
              </div>
              <ResultCount count={filtered.length} />
            </div>
            {filtered.length ? (
              <div className={`tg ${view === "list" ? "lv" : ""}`}>
                {filtered.map((tool) => (
                  <CategoryToolCard
                    key={tool.id}
                    tool={tool}
                    description={cardDescription(tool)}
                    comingSoon={config.comingSoon}
                    favorite={favorites.includes(tool.id)}
                    onFavorite={() => toggleFavorite(tool.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="es">
                <span className="ei">
                  <Icon name="search" size={28} />
                </span>
                <h3>No {category.shortName.toLowerCase()} tools found</h3>
                <p>Try a different keyword or select another tool type.</p>
                <button
                  className="btn"
                  onClick={() => {
                    setQuery("");
                    setGroup("all");
                  }}
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="category-block">
          <div className="wrap">
            <div className="sh c">
              <h2>{config.featuresHeading}</h2>
              {config.featuresText && <p>{config.featuresText}</p>}
            </div>
            <div className="fcg">
              {config.features.map(([icon, title, text]) => (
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
        <section className="category-block">
          <div className="wrap">
            <div className="sh c">
              <h2>{config.stepsHeading}</h2>
            </div>
            <div className="steps">
              {config.steps.map(([icon, title, text], index) => (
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
        <section className="category-block">
          <div className="wrap">
            <div className="edu">
              <h2>{config.educationHeading}</h2>
              {config.educationIntro && <p>{config.educationIntro}</p>}
              {config.education.map(([heading, text, guide], index) => (
                <div key={heading}>
                  <h3>{heading}</h3>
                  {(typeof text === "string"
                    ? [guide ? [text, " ", guide, "."] : [text]]
                    : text
                  ).map((paragraph) => (
                    <p key={paragraph[0].toString()}>
                      {paragraph.map((part) =>
                        typeof part === "string" ? (
                          part
                        ) : (
                          <Link
                            key={part.href}
                            className="category-guide"
                            href={part.href}
                          >
                            {part.label}
                          </Link>
                        ),
                      )}
                    </p>
                  ))}
                  {index === (config.calloutIndex ?? 2) && config.callout && (
                    <div className="callout">
                      <Icon name="shieldCheck" size={20} />
                      <p>{config.callout}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
        <section>
          <div className="wrap">
            <div className="category-related-head">
              <div className="sh">
                <h2>Explore More Tool Categories</h2>
                <p>
                  {config.relatedText ??
                    "Discover more useful tools for your everyday digital tasks."}
                </p>
              </div>
              <Link className="btn" href="/tools">
                Explore All Tools
              </Link>
            </div>
            <div className="rel">
              {categories
                .filter((item) => item.id !== slug)
                .map((item) => (
                  <Link
                    href={`/tools/category/${item.id}`}
                    className={`bc ${item.active ? "" : "off"}`}
                    style={{ "--c": item.color } as React.CSSProperties}
                    key={item.id}
                  >
                    <span className="cico">
                      <Icon name={categoryIcons[item.id]} size={22} />
                    </span>
                    <h3>{item.name}</h3>
                    {item.active ? (
                      <span className="go">
                        {toolCount(
                          tools.filter(
                            (tool) =>
                              tool.category === item.id && isOperational(tool),
                          ).length,
                          "available ",
                        )}
                        <Icon name="arrow" size={16} />
                      </span>
                    ) : (
                      <span className="soon">Coming Soon</span>
                    )}
                  </Link>
                ))}
            </div>
          </div>
        </section>
        <section className="category-block">
          <div className="wrap">
            <div className="sh c">
              <JsonLd data={buildFaqPageSchema(config.faqs)} />
              <h2>{config.faqHeading}</h2>
            </div>
            <div className="faq">
              {config.faqs.map(([question, answer], index) => (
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
        <section className="category-cta">
          <div className="wrap">
            <div className="cta">
              <span className="mono-d category-mono-left">{"{ }"}</span>
              <span className="mono-d category-mono-right">{"</>"}</span>
              <h2>{config.ctaHeading}</h2>
              <p>{config.ctaText}</p>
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

function CategoryToolCard({
  tool,
  description,
  comingSoon,
  favorite,
  onFavorite,
}: {
  tool: CategoryTool;
  description: string;
  comingSoon: boolean;
  favorite: boolean;
  onFavorite: () => void;
}) {
  const available = !comingSoon && isOperational(tool);
  return (
    <article className="tc">
      <div className="top">
        <span className="cico">
          <Icon name={toolIcons[tool.iconKey] ?? "code"} />
        </span>
        {comingSoon ? (
          <span className="soon">Coming Soon</span>
        ) : available ? (
          <button
            className="fav"
            aria-label={`Favorite ${tool.name}`}
            aria-pressed={favorite}
            onClick={onFavorite}
          >
            <Icon name="heart" size={18} />
          </button>
        ) : null}
      </div>
      <h3>
        {available ? (
          <Link className="tool-heading-link" href={`/tools/${tool.slug}`}>
            {tool.name}
          </Link>
        ) : (
          tool.name
        )}
      </h3>
      <p>{description}</p>
      <span className="cat">{tool.group}</span>
      {!comingSoon &&
        (available ? (
          <Link
            className="use"
            href={`/tools/${tool.slug}`}
            aria-label={`Use Tool: ${tool.name}`}
          >
            Use Tool <Icon name="arrow" size={16} />
          </Link>
        ) : (
          <span className="use unavailable">Coming Soon</span>
        ))}
    </article>
  );
}

function CategoryPreview({ kind }: { kind: CategoryConfigPreview }) {
  const names = {
    code: "response.json",
    text: "draft.txt",
    seo: "search-preview",
    image: "preview.png",
    pdf: "documents.pdf",
    calculator: "Date Difference",
  } as const;
  return (
    <div className="art" aria-hidden="true">
      <div className="ide">
        <div className="ih">
          <i />
          <i />
          <i />
          <span>{names[kind]}</span>
        </div>
        <div className={`category-preview preview-${kind}`}>
          {kind === "code" && (
            <pre>
              <code>{`{\n  "name": "SpiffyTool",\n  "tools": ["json", "html"],\n  "minify": true,\n  "indent": 2\n}`}</code>
            </pre>
          )}
          {kind === "text" && (
            <>
              <div className="row">
                <span className="tag">6 words</span>
                <span className="tag">36 characters</span>
                <span className="tag">1 sentence</span>
              </div>
              <p>
                Great <mark>tools</mark> make simple work <mark>faster</mark>.
              </p>
              <div className="row">
                <span className="tag">UPPERCASE</span>
                <span className="tag">Title Case</span>
              </div>
            </>
          )}
          {kind === "seo" && (
            <>
              <small>example.com › blog › meta-tags</small>
              <div className="preview-title">
                Meta Tags Explained for Beginners
              </div>
              <p>
                A short, clear <mark>meta description</mark> tells readers what
                a page covers.
              </p>
            </>
          )}
          {kind === "image" && (
            <div className="image-preview">
              <Icon name="image" size={72} />
              <Icon name="arrow" />
              <Icon name="image" size={48} />
            </div>
          )}
          {kind === "pdf" && (
            <div className="pdf-preview">
              {[1, 2, 3].map((item) => (
                <span key={item}>
                  <Icon name="file" size={40} />
                </span>
              ))}
            </div>
          )}
          {kind === "calculator" && (
            <>
              <div className="row">
                <span className="tag">Start date: January 1, 2025</span>
                <span className="tag">End date: January 11, 2025</span>
              </div>
              <div className="calc-result">10 days</div>
              <div className="row">
                <span className="tag">1 week and 3 days</span>
                <span className="tag">Example · Exclusive counting</span>
              </div>
            </>
          )}
        </div>
        <div className="term">
          {kind === "calculator" ? (
            "calendar --preview"
          ) : (
            <>
              <span>$</span> {`${kind} --preview`}
            </>
          )}
          <b />
        </div>
      </div>
    </div>
  );
}

type CategoryConfigPreview =
  (typeof categoryConfigs)[keyof typeof categoryConfigs]["preview"];
