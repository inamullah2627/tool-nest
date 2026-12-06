"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { DesignFooter, DesignHeader } from "@/components/design/site-shell";
import { Icon } from "@/components/design/icon";
import { usePreferences } from "@/components/providers/app-providers";
import {
  categories,
  categoryMap,
  plannedCategoryTools,
  tools,
} from "@/data/tools";
import type { CategoryId } from "@/types/tool";
import { categoryIcons, ExactToolCard } from "@/features/home/react-home-page";
import { JsonLd } from "@/components/seo/json-ld";
import { buildFaqPageSchema } from "@/lib/seo/structured-data";

type QuickFilter = "all" | "favorites" | "recent";
const operationalTools = tools.filter(
  (tool) => tool.implementationStatus === "operational",
);
const upcomingTools = [
  ...tools.filter((tool) => tool.implementationStatus !== "operational"),
  ...plannedCategoryTools,
];
const faqs = [
  [
    "Are all ToolNest tools free to use?",
    "Yes. Every tool listed here is free to use, and no subscription is required.",
  ],
  [
    "How do I find the right tool?",
    "Use the search field, pick a category, or combine filters and sorting to narrow the directory.",
  ],
  [
    "Do I need to download any software?",
    "No. The tools are designed to run in your web browser, so nothing needs to be installed.",
  ],
  [
    "Can I use these tools on my phone?",
    "Yes. The layout adapts to phones and tablets, with touch-friendly controls.",
  ],
  [
    "Can I save my favorite tools?",
    "Yes. Tap the heart on any tool card, then use the Favorites filter to find it again.",
  ],
  [
    "Will more tools be added in the future?",
    "We plan to expand the collection over time, including Image, PDF and Calculator categories. No release dates have been set.",
  ],
] as const;

type ReactToolsPageProps = {
  initialQuery: string;
  initialCategory: "all" | CategoryId;
  initialAvailability: "now" | "soon";
};

export function ReactToolsPage({
  initialQuery,
  initialCategory,
  initialAvailability,
}: ReactToolsPageProps) {
  const { favorites, recent } = usePreferences();
  const availableToolCount = operationalTools.length;
  const activeCategoryCount = new Set(
    operationalTools.map((tool) => tool.category),
  ).size;
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<"all" | CategoryId>(initialCategory);
  const [quick, setQuick] = useState<QuickFilter>("all");
  const [availability, setAvailability] = useState<"now" | "soon">(
    initialAvailability,
  );
  const [sort, setSort] = useState("rec");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape" && filtersOpen) {
        setFiltersOpen(false);
        filterButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [filtersOpen]);

  useEffect(() => {
    if (filtersOpen) drawerCloseRef.current?.focus();
  }, [filtersOpen]);

  const filtered = useMemo(() => {
    let result = [...operationalTools];
    if (category !== "all")
      result = result.filter((tool) => tool.category === category);
    if (quick === "favorites")
      result = result.filter((tool) => favorites.includes(tool.id));
    if (quick === "recent")
      result = result
        .filter((tool) => recent.includes(tool.id))
        .sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
    const needle = query.toLowerCase().trim();
    if (needle)
      result = result.filter((tool) =>
        [
          tool.name,
          tool.shortDescription,
          ...tool.keywords,
          categoryMap[tool.category].name,
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle),
      );
    if (sort === "az") result.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "za") result.sort((a, b) => b.name.localeCompare(a.name));
    return result;
  }, [category, quick, query, sort, favorites, recent]);
  const filteredUpcoming = useMemo(() => {
    let result = [...upcomingTools];
    if (category !== "all") {
      result = result.filter((tool) => tool.category === category);
    }
    const needle = query.toLowerCase().trim();
    if (needle) {
      result = result.filter((tool) =>
        [tool.name, tool.shortDescription, categoryMap[tool.category].name]
          .join(" ")
          .toLowerCase()
          .includes(needle),
      );
    }
    if (sort === "az") result.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "za") result.sort((a, b) => b.name.localeCompare(a.name));
    return result;
  }, [category, query, sort]);
  const reset = () => {
    setQuery("");
    setCategory("all");
    setQuick("all");
    setAvailability("now");
    setSort("rec");
  };
  const filters = (
    <>
      <FilterGroup
        title="Categories"
        options={[
          ["all", "All Tools", "grid"],
          ["developer", "Developer Tools", "code"],
          ["text", "Text Tools", "type"],
          ["seo", "SEO Tools", "search"],
          ["image", "Image Tools", "image"],
          ["pdf", "PDF Tools", "file"],
          ["calculators", "Calculators", "calc"],
        ]}
        current={category}
        onChange={(value) => setCategory(value as typeof category)}
      />
      <FilterGroup
        title="Quick Access"
        options={[
          ["all", "All Available Tools", "zap"],
          ["favorites", "Favorites", "heart"],
          ["recent", "Recently Used", "clock"],
        ]}
        current={quick}
        onChange={(value) => setQuick(value as QuickFilter)}
      />
      <FilterGroup
        title="Availability"
        options={[
          ["now", "Available Now", "check"],
          ["soon", "Coming Soon", "clock"],
        ]}
        current={availability}
        onChange={(value) => setAvailability(value as typeof availability)}
      />
      <button
        className="btn"
        style={{ width: "100%", justifyContent: "center" }}
        onClick={reset}
      >
        Clear Filters
      </button>
    </>
  );
  const resultTitle =
    availability === "soon"
      ? "Coming Soon"
      : quick === "favorites"
        ? "Favorites"
        : quick === "recent"
          ? "Recently Used"
          : category === "all"
            ? "All Tools"
            : categoryMap[category].name;
  return (
    <div className="page-tools">
      <DesignHeader />
      <main>
        <section className="hero ph">
          <div
            className="fl"
            style={
              { "--c": "#4F46E5", right: "9%", top: 60 } as React.CSSProperties
            }
          >
            <Icon name="braces" size={22} />
          </div>
          <div
            className="fl"
            style={
              {
                "--c": "#9333EA",
                right: "20%",
                top: 130,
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
                right: "6%",
                top: 160,
                animationDelay: "-1s",
              } as React.CSSProperties
            }
          >
            <Icon name="search" size={22} />
          </div>
          <div className="wrap">
            <nav className="bcr" aria-label="Breadcrumb">
              <Link href="/">
                <Icon name="home" size={14} />
                Home
              </Link>
              <span>/</span>
              <span aria-current="page">All Tools</span>
            </nav>
            <span className="eyebrow">
              <Icon name="zap" size={14} />
              YOUR DIGITAL TOOLKIT
            </span>
            <h1>Explore All Tools</h1>
            <p className="lead">
              Discover free, powerful and easy-to-use online tools designed to
              simplify your everyday digital tasks.
            </p>
            <div className="trust">
              {[
                `${availableToolCount} Available Tools`,
                `${activeCategoryCount} Active Categories`,
                "Free to Use",
                "No Registration",
              ].map((label) => (
                <span key={label}>
                  <Icon name="check" size={16} />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </section>
        <section style={{ padding: "32px 0 0" }}>
          <div className="wrap">
            <div className="sw" style={{ maxWidth: "none" }}>
              <div className="sb">
                <span style={{ color: "var(--m)", display: "flex" }}>
                  <Icon name="search" size={22} />
                </span>
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  type="text"
                  placeholder="Search tools by name, category or keyword..."
                  autoComplete="off"
                  aria-label="Search tools"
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
                <kbd>Ctrl + K</kbd>
              </div>
            </div>
            <div
              className="pop"
              style={{ justifyContent: "flex-start", margin: "16px 0 0" }}
            >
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
                  onClick={() => setQuery(name)}
                >
                  {name}
                </button>
              ))}
            </div>
            <div className="cn">
              <CategoryButton
                label="All Tools"
                sub={`${availableToolCount} tools`}
                icon="grid"
                active={category === "all" && availability === "now"}
                onClick={() => {
                  setCategory("all");
                  setAvailability("now");
                }}
              />
              {categories.map((item) => (
                <CategoryButton
                  key={item.id}
                  label={item.name}
                  sub={formatToolCount(
                    operationalTools.filter((tool) => tool.category === item.id)
                      .length,
                  )}
                  icon={categoryIcons[item.id]}
                  color={item.color}
                  active={category === item.id && availability === "now"}
                  onClick={() =>
                    operationalTools.some((tool) => tool.category === item.id)
                      ? (setCategory(item.id), setAvailability("now"))
                      : setAvailability("soon")
                  }
                />
              ))}
            </div>
          </div>
        </section>
        <section style={{ padding: "32px 0 96px" }}>
          <div className="wrap">
            <div className="dir">
              <aside className="sd" aria-label="Filters">
                {filters}
              </aside>
              <div style={{ minWidth: 0 }}>
                <div className="tb">
                  <div>
                    <h2 style={{ fontSize: 24, fontWeight: 600 }}>
                      {resultTitle}
                    </h2>
                    <span style={{ fontSize: 14, color: "var(--m)" }}>
                      {availability === "soon"
                        ? filteredUpcoming.length
                        : filtered.length}{" "}
                      {availability === "soon" ? "upcoming " : ""}tools
                    </span>
                  </div>
                  <div
                    style={{ display: "flex", gap: 10, alignItems: "center" }}
                  >
                    <button
                      ref={filterButtonRef}
                      className="btn fbtn"
                      onClick={() => setFiltersOpen(true)}
                    >
                      <Icon name="sliders" size={16} />
                      Filters
                    </button>
                    <select
                      className="sel"
                      value={sort}
                      onChange={(event) => setSort(event.target.value)}
                      aria-label="Sort tools"
                    >
                      <option value="rec">Recommended</option>
                      <option value="az">Name: A–Z</option>
                      <option value="za">Name: Z–A</option>
                    </select>
                    <div className="vt">
                      <button
                        aria-pressed={view === "grid"}
                        onClick={() => setView("grid")}
                        aria-label="Grid view"
                      >
                        <Icon name="grid" size={18} />
                      </button>
                      <button
                        aria-pressed={view === "list"}
                        onClick={() => setView("list")}
                        aria-label="List view"
                      >
                        <Icon name="list" size={18} />
                      </button>
                    </div>
                  </div>
                </div>
                {availability === "soon" ? (
                  filteredUpcoming.length ? (
                    <UpcomingGrid tools={filteredUpcoming} view={view} />
                  ) : (
                    <EmptyState reset={reset} quick={quick} />
                  )
                ) : filtered.length ? (
                  <div className={`tg ${view === "list" ? "lv" : ""}`}>
                    {filtered.map((tool) => (
                      <ExactToolCard tool={tool} detailedIcon key={tool.id} />
                    ))}
                  </div>
                ) : (
                  <EmptyState reset={reset} quick={quick} />
                )}
              </div>
            </div>
          </div>
        </section>
        <ComingSoon />
        <Editorial />
        <section style={{ paddingTop: 0 }}>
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
        <section style={{ padding: 0 }}>
          <div className="wrap">
            <div className="cta" style={{ padding: "56px 32px" }}>
              <h2 style={{ fontSize: 36 }}>Can’t Find the Tool You Need?</h2>
              <p>
                We’re always looking for new ways to make your everyday tasks
                easier. Tell us what tool you would like to see next.
              </p>
              <Link href="/contact?inquiry=suggest-a-tool" className="btn w">
                Suggest a Tool
              </Link>
              <Link href="/contact" className="sl">
                Contact Us
              </Link>
            </div>
          </div>
        </section>
      </main>
      <DesignFooter />
      {filtersOpen && (
        <div
          className="drawer open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tools-filter-title"
        >
          <button
            className="bk"
            aria-label="Close filters"
            onClick={() => setFiltersOpen(false)}
          />
          <aside>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <h3 id="tools-filter-title" style={{ fontSize: 20 }}>
                Filters
              </h3>
              <button
                ref={drawerCloseRef}
                className="ib"
                aria-label="Close filters"
                onClick={() => {
                  setFiltersOpen(false);
                  filterButtonRef.current?.focus();
                }}
              >
                <Icon name="x" />
              </button>
            </div>
            {filters}
            <button
              className="btn pr"
              onClick={() => setFiltersOpen(false)}
              style={{ width: "100%", justifyContent: "center", marginTop: 16 }}
            >
              Show{" "}
              {availability === "soon"
                ? filteredUpcoming.length
                : filtered.length}{" "}
              tools
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}

function formatToolCount(count: number) {
  return `${count} ${count === 1 ? "tool" : "tools"}`;
}

function FilterGroup({
  title,
  options,
  current,
  onChange,
}: {
  title: string;
  options: readonly string[][];
  current: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="gp">
      <div className="gh">{title}</div>
      {options.map(([value, label, icon]) => (
        <button
          className="fo"
          aria-pressed={current === value}
          onClick={() => onChange(value)}
          key={value}
        >
          <span className="fi">
            <Icon name={icon as Parameters<typeof Icon>[0]["name"]} size={16} />
          </span>
          {label}
        </button>
      ))}
    </div>
  );
}
function CategoryButton({
  label,
  sub,
  icon,
  color = "var(--p)",
  active,
  onClick,
}: {
  label: string;
  sub: string;
  icon: Parameters<typeof Icon>[0]["name"];
  color?: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className="cb"
      style={{ "--c": color } as React.CSSProperties}
      aria-pressed={active}
      onClick={onClick}
    >
      <span className="cico">
        <Icon name={icon} size={18} />
      </span>
      <span>
        <b>{label}</b>
        <small>{sub}</small>
      </span>
    </button>
  );
}
function UpcomingGrid({
  tools,
  view,
}: {
  tools: typeof upcomingTools;
  view: "grid" | "list";
}) {
  return (
    <div className={`tg ${view === "list" ? "lv" : ""}`}>
      {tools.map((tool) => {
        const category = categoryMap[tool.category];
        return (
          <article
            className="tc"
            style={{ "--c": category.color } as React.CSSProperties}
            key={tool.id}
          >
            <div className="top">
              <span className="cico">
                <Icon name={categoryIcons[category.id]} />
              </span>
              <span className="soon">Coming Soon</span>
            </div>
            <h3>{tool.name}</h3>
            <p>{tool.shortDescription}</p>
            <span className="cat">{category.shortName} Tools</span>
          </article>
        );
      })}
    </div>
  );
}
function EmptyState({
  reset,
  quick,
}: {
  reset: () => void;
  quick: QuickFilter;
}) {
  return (
    <div className="es">
      <div className="ei">
        <Icon
          name={
            quick === "favorites"
              ? "heart"
              : quick === "recent"
                ? "clock"
                : "search"
          }
          size={28}
        />
      </div>
      <h3>
        {quick === "favorites"
          ? "Your favorite tools live here"
          : quick === "recent"
            ? "No recently used tools yet"
            : "No tools found"}
      </h3>
      <p>
        {quick === "favorites"
          ? "Tap the heart on any tool to save it here for quick access."
          : quick === "recent"
            ? "Tools you open will appear here so you can jump back in quickly."
            : "Try a different keyword or adjust your filters."}
      </p>
      <button className="btn pr" onClick={reset}>
        Reset Filters
      </button>
    </div>
  );
}
function ComingSoon() {
  return (
    <section>
      <div className="wrap">
        <div className="sh c">
          <h2>More Powerful Tools Are on the Way</h2>
        </div>
        <div className="bento">
          {categories
            .filter((item) =>
              plannedCategoryTools.some((tool) => tool.category === item.id),
            )
            .map((category) => (
              <div
                className="bc off"
                style={
                  {
                    "--c": category.color,
                    gridColumn: "span 2",
                    minHeight: 240,
                  } as React.CSSProperties
                }
                key={category.id}
              >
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
                  <span className="soon">Coming Soon</span>
                </div>
                <h3 style={{ zIndex: 1 }}>{category.name}</h3>
                <p style={{ zIndex: 1 }}>{category.description}</p>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                    zIndex: 1,
                    marginTop: "auto",
                  }}
                >
                  {plannedCategoryTools
                    .filter((tool) => tool.category === category.id)
                    .map((tool) => (
                      <span className="mini" key={tool.id}>
                        {tool.name}
                      </span>
                    ))}
                </div>
              </div>
            ))}
        </div>
      </div>
    </section>
  );
}
function Editorial() {
  return (
    <section style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="ed">
          <h2>Free Online Tools for Every Workflow</h2>
          <div>
            <p>
              ToolNest brings together practical online tools for developers,
              designers, students, marketers and content creators. Instead of
              hunting for a different site each time, you can format code, clean
              up text or prepare SEO metadata from one familiar place.
            </p>
            <p>
              Where a tool supports it, processing happens directly in your
              browser, so there is nothing to install. Open a tool, paste your
              input and copy the result in moments.
            </p>
            <p>
              Every tool is free and does not require registration. We are
              expanding our Developer, Text, SEO, Image, PDF and Calculator
              collections over time.
            </p>
            <ul>
              {[
                "Built for quick, everyday tasks",
                "No installation or sign-up needed",
                "Works across desktop, tablet and mobile",
              ].map((label) => (
                <li key={label}>
                  <Icon name="check" size={18} />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
