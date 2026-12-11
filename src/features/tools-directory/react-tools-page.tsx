"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { DesignFooter, DesignHeader } from "@/components/design/site-shell";
import { Icon } from "@/components/design/icon";
import { usePreferences } from "@/components/providers/app-providers";
import {
  categories,
  categoryMap,
  plannedCategoryTools,
  tools,
} from "@/data/tools";
import {
  defaultDirectoryQuery,
  readDirectoryQuery,
  writeDirectoryQuery,
  type DirectoryQuery,
} from "./directory-query";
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
const popularToolIds = [
  "json-formatter",
  "word-counter",
  "meta-tag-generator",
  "css-minifier",
];
const popularTools = popularToolIds.flatMap((id) =>
  operationalTools.filter((tool) => tool.id === id),
);
const faqs = [
  [
    "How do I find the right tool on SpiffyTool?",
    "Search by tool name or enter a task or term, such as validate JSON. Narrow the results with filters or sort them by name.",
  ],
  [
    "Are the available tools free to use?",
    "Yes. Tools under Available Now are free to use and require no account.",
  ],
  [
    "How do I filter tools by category?",
    "Choose a category above the results or in Filters. To return to the full available catalog, select the All Tools shortcut above the results or Clear Filters.",
  ],
  [
    "Can I save my favorite tools?",
    "Select the heart on a tool card, then choose Favorites under Quick Access. Favorites are stored in your current browser and do not sync across devices.",
  ],
  [
    "What is the difference between Available Now and Coming Soon?",
    "Available Now shows tools you can open today. Coming Soon lists planned tools and shows what each one is intended to do.",
  ],
  [
    "Can I browse the tool directory on my phone?",
    "Yes. Use search or the category shortcuts, and open Filters to choose availability or access Favorites and Recently Used.",
  ],
] as const;

function DirectoryUrlSync({ sync }: { sync: () => void }) {
  const params = useSearchParams();

  useLayoutEffect(() => {
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, [params, sync]);

  return null;
}

export function ReactToolsPage() {
  const {
    favorites,
    recent,
    historyEnabled,
    historyReady,
    historyStorageError,
    setHistoryEnabled,
    clearHistory,
  } = usePreferences();
  const availableToolCount = operationalTools.length;
  const activeCategoryCount = new Set(
    operationalTools.map((tool) => tool.category),
  ).size;
  const [directoryQuery, setDirectoryQuery] = useState(defaultDirectoryQuery);
  const { query, category, availability } = directoryQuery;
  const [quick, setQuick] = useState<QuickFilter>("all");
  const [sort, setSort] = useState("rec");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLHeadingElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const lastSyncedSearch = useRef("");

  const syncFilters = useCallback(() => {
    const search = window.location.search;
    if (search === lastSyncedSearch.current) return;

    lastSyncedSearch.current = search;
    const params = new URLSearchParams(search);
    const next = readDirectoryQuery((key) => params.get(key));
    setDirectoryQuery(next);
    if (next.availability === "soon") setQuick("all");
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!dialogRef.current?.open) searchRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function updateFilters(changes: Partial<DirectoryQuery>) {
    const next = { ...directoryQuery, ...changes };
    setDirectoryQuery(next);
    if (next.availability === "soon") setQuick("all");
    const url = new URL(window.location.href);
    writeDirectoryQuery(url, next);
    if (url.href !== window.location.href) {
      lastSyncedSearch.current = url.search;
      window.history.replaceState(null, "", url);
    }
  }

  function closeFilters() {
    dialogRef.current?.close();
  }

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
    updateFilters(defaultDirectoryQuery);
    setQuick("all");
    setSort("rec");
  };
  function resetAndFocusResults() {
    resultsRef.current?.focus({ preventScroll: true });
    reset();
  }
  const filters = (
    <>
      <FilterGroup
        title="Categories"
        options={[
          ["all", "All Tools", "grid"],
          ...categories.map((item) => [
            item.id,
            item.name,
            categoryIcons[item.id],
          ]),
        ]}
        current={category}
        onChange={(value) =>
          updateFilters({ category: value as DirectoryQuery["category"] })
        }
      />
      {availability === "now" && (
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
      )}
      <FilterGroup
        title="Availability"
        options={[
          ["now", "Available Now", "check"],
          ["soon", "Coming Soon", "clock"],
        ]}
        current={availability}
        onChange={(value) =>
          updateFilters({
            availability: value as DirectoryQuery["availability"],
          })
        }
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
  const resultCount =
    availability === "soon" ? filteredUpcoming.length : filtered.length;
  const resultSummary = resultCount
    ? `${formatToolCount(resultCount)} found in ${resultTitle}.`
    : `No tools found in ${resultTitle}.`;
  const activeFilters = [
    query.trim() && `Search: ${query.trim()}`,
    category !== "all" && categoryMap[category].name,
    availability === "soon" && "Coming Soon",
    quick === "favorites" && "Favorites",
    quick === "recent" && "Recently Used",
  ].filter(Boolean);

  useEffect(() => {
    const timer = window.setTimeout(() => setAnnouncement(resultSummary), 350);
    return () => window.clearTimeout(timer);
  }, [resultSummary]);

  return (
    <div className="page-tools">
      <Suspense fallback={null}>
        <DirectoryUrlSync sync={syncFilters} />
      </Suspense>
      <DesignHeader />
      <main id="main-content" tabIndex={-1}>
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
              TOOL DIRECTORY
            </span>
            <h1>Explore All Online Tools</h1>
            <p className="lead">
              Browse the SpiffyTool online tools directory to find the right
              tool for your task. Search by name or keyword, explore six
              categories, and filter available tools to quickly find what you
              need.
            </p>
            <div
              className="trust"
              role="group"
              aria-label="Available tool details"
            >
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
            <div id="recent-tool-history" className="recent-tool-history">
              <label>
                <input
                  type="checkbox"
                  checked={historyEnabled}
                  disabled={!historyReady}
                  aria-describedby="recent-tool-history-description"
                  onChange={(event) => setHistoryEnabled(event.target.checked)}
                />
                Save recently used tools
              </label>
              <p id="recent-tool-history-description">
                Off by default. Turn it on to remember up to eight tools in this
                browser. Turning it off clears the list.
              </p>
              {historyEnabled && (
                <button
                  type="button"
                  className="btn"
                  onClick={clearHistory}
                  disabled={!recent.length}
                >
                  Clear history
                </button>
              )}
              {historyStorageError && (
                <p role="status">
                  Browser storage could not be updated. Previously saved history may remain. Clear this site’s data in your browser settings to remove it.
                </p>
              )}
            </div>
            <div className="sw" style={{ maxWidth: "none" }}>
              <div className="sb">
                <span style={{ color: "var(--m)", display: "flex" }}>
                  <Icon name="search" size={22} />
                </span>
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(event) =>
                    updateFilters({ query: event.target.value })
                  }
                  type="text"
                  placeholder="Search tools by name, category or keyword..."
                  autoComplete="off"
                  aria-label="Search tools"
                />
                {query && (
                  <button
                    className="ib"
                    onClick={() => {
                      searchRef.current?.focus();
                      updateFilters({ query: "" });
                    }}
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
              {popularTools.map((tool) => (
                <button
                  className="chip"
                  key={tool.id}
                  onClick={() => {
                    setQuick("all");
                    updateFilters({
                      ...defaultDirectoryQuery,
                      query: tool.name,
                    });
                  }}
                >
                  {tool.name}
                </button>
              ))}
            </div>
            <div className="cn">
              <CategoryButton
                label="All Tools"
                sub={`${availableToolCount} tools`}
                icon="grid"
                active={activeFilters.length === 0}
                onClick={reset}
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
                      ? updateFilters({
                          category: item.id,
                          availability: "now",
                        })
                      : updateFilters({
                          category: item.id,
                          availability: "soon",
                        })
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
                    <h2
                      ref={resultsRef}
                      tabIndex={-1}
                      style={{ fontSize: 24, fontWeight: 600 }}
                    >
                      {resultTitle}
                    </h2>
                    <span style={{ fontSize: 14, color: "var(--m)" }}>
                      {resultCount} {availability === "soon" ? "upcoming " : ""}
                      {resultCount === 1 ? "tool" : "tools"}
                    </span>
                  </div>
                  <div className="tool-directory-controls">
                    <button
                      ref={filterButtonRef}
                      className="btn fbtn"
                      aria-haspopup="dialog"
                      aria-controls="tools-filters"
                      onClick={() => {
                        dialogRef.current?.showModal();
                        setFiltersOpen(true);
                        drawerCloseRef.current?.focus();
                      }}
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
                <div className="sr-only" role="status">
                  {announcement}
                </div>
                {activeFilters.length > 0 && (
                  <div className="tool-directory-active-filters">
                    <span>Active filters: {activeFilters.join(" · ")}</span>
                    <button className="btn" onClick={resetAndFocusResults}>
                      Clear Filters
                    </button>
                  </div>
                )}
                {availability === "soon" ? (
                  filteredUpcoming.length ? (
                    <UpcomingGrid tools={filteredUpcoming} view={view} />
                  ) : (
                    <EmptyState reset={resetAndFocusResults} quick={quick} />
                  )
                ) : filtered.length ? (
                  <div className={`tg ${view === "list" ? "lv" : ""}`}>
                    {filtered.map((tool) => (
                      <ExactToolCard
                        tool={tool}
                        detailedIcon
                        contextualLinkName
                        key={tool.id}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState reset={resetAndFocusResults} quick={quick} />
                )}
              </div>
            </div>
          </div>
        </section>
        <ComingSoon
          browse={() => {
            setSort("rec");
            updateFilters({ ...defaultDirectoryQuery, availability: "soon" });
            resultsRef.current?.focus();
          }}
        />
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
                Looking for a tool that isn’t available yet? Suggest a new tool
                or contact us to share your feedback.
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
      <dialog
        ref={dialogRef}
        id="tools-filters"
        className="drawer open tool-filter-dialog"
        aria-labelledby="tools-filter-title"
        onClose={() => {
          setFiltersOpen(false);
          filterButtonRef.current?.focus();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeFilters();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const controls =
            event.currentTarget.querySelectorAll<HTMLButtonElement>("button");
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }}
      >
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
              onClick={closeFilters}
            >
              <Icon name="x" />
            </button>
          </div>
          {filters}
          <div className="sr-only" role="status">
            {filtersOpen ? announcement : ""}
          </div>
          <button
            className="btn pr"
            onClick={closeFilters}
            style={{ width: "100%", justifyContent: "center", marginTop: 16 }}
          >
            Show {formatToolCount(resultCount)}
          </button>
        </aside>
      </dialog>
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
            ? "Turn on recently used tools above to save tools you use in this browser."
            : "Try a different keyword or adjust your filters."}
      </p>
      <button className="btn pr" onClick={reset}>
        Reset Filters
      </button>
    </div>
  );
}
function ComingSoon({ browse }: { browse: () => void }) {
  return (
    <section>
      <div className="wrap">
        <div className="sh c">
          <h2>Upcoming Tools</h2>
          <p>
            Preview upcoming additions to Image Tools, PDF Tools, and
            Calculators.
          </p>
          <button className="btn" onClick={browse}>
            Browse all {upcomingTools.length} upcoming tools
          </button>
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
                  <span className="soon">Upcoming additions</span>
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
          <h2>Find the Right Tool for Your Task</h2>
          <div>
            <p>
              Search the tool directory by name or task, or browse online tools
              by category. Developer tools format code, text tools help you
              count words or clean up text, and SEO tools generate metadata and
              URL slugs. You can also compress images, merge PDFs, or calculate
              the time between dates.
            </p>
            <p>
              Use Available Now to find tools you can open today. Coming Soon
              shows planned additions. Refine your results by category or search
              term, then sort by name or use the recommended order.
            </p>
            <p>
              Select the heart on any available tool to save it to Favorites.
              Open Favorites under Quick Access to find it again in the same
              browser.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
