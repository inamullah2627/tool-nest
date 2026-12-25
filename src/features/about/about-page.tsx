import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { DesignFooter, DesignHeader } from "@/components/design/site-shell";
import { Icon, type IconName } from "@/components/design/icon";
import { categories, tools } from "@/data/tools";
import type { CategoryId } from "@/types/tool";

const categoryIcons: Record<CategoryId, IconName> = {
  developer: "code",
  text: "type",
  seo: "search",
  image: "image",
  pdf: "file",
  calculators: "calc",
};

const sectionLinks = [
  ["What SpiffyTool offers", "about-story"],
  ["Purpose", "about-mission"],
  ["Principles", "about-values"],
  ["Categories", "about-categories"],
  ["Privacy", "privacy"],
] as const;

const categoryDescriptions: Record<CategoryId, string> = {
  developer: "Format JSON and HTML, validate JSON, or minify CSS.",
  text: "Count words, change letter case, remove duplicate lines, and clean up text.",
  seo: "Generate meta tags, URL slugs, Open Graph tags, and robots.txt files.",
  image: "Crop, resize, or compress supported JPEG, PNG, and WebP images.",
  pdf: "Combine PDFs, choose pages, or convert between JPG and PDF.",
  calculators:
    "Compare dates, count business days, or calculate matrix density and sparsity.",
};

const values: Array<[IconName, string, string]> = [
  [
    "spark",
    "Simplicity",
    "Task-specific controls keep the options relevant to the job at hand.",
  ],
  [
    "accessibility",
    "Accessibility",
    "The layout adapts to phones and larger screens, with light and dark modes.",
  ],
  [
    "shieldCheck",
    "Privacy",
    "Supported tool inputs are processed on your device.",
  ],
  [
    "zap",
    "Practical Workflows",
    "Go from input to a result you can review, copy, or download where supported.",
  ],
  [
    "unlock",
    "Free Access",
    "The tools available today are free to use without registration.",
  ],
  [
    "refresh",
    "Continuous Improvement",
    "Accessibility and clearer instructions are priorities as the toolkit grows.",
  ],
];

const audiences: Array<[string, IconName, string, string]> = [
  [
    "#4F46E5",
    "code",
    "Developers",
    "Format code snippets or check JSON before using it in a project.",
  ],
  [
    "#9333EA",
    "penline",
    "Writers and Content Creators",
    "Check a draft’s word count or clean up a copied list.",
  ],
  [
    "#059669",
    "search",
    "Website Owners and SEO Professionals",
    "Draft a page title, URL slug, or social sharing tags before publishing.",
  ],
  [
    "#0284C7",
    "grad",
    "Students and Everyday Users",
    "Combine handouts into one PDF or check the number of days between dates.",
  ],
];

function colorStyle(color: string) {
  return { "--c": color } as CSSProperties;
}

function FeatureCard({
  icon,
  title,
  children,
  color = "#4F46E5",
}: {
  icon: IconName;
  title: string;
  children: ReactNode;
  color?: string;
}) {
  return (
    <article className="tc about-feature-card" style={colorStyle(color)}>
      <span className="cico">
        <Icon name={icon} size={22} />
      </span>
      <h3>{title}</h3>
      <p>{children}</p>
    </article>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="sh c about-section-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function HeroVisualCard({
  category,
  label,
  children,
}: {
  category: CategoryId;
  label: string;
  children: ReactNode;
}) {
  const data = categories.find((item) => item.id === category)!;
  return (
    <div className="about-visual-card" style={colorStyle(data.color)}>
      <div className="about-visual-card-head">
        <span className="cico">
          <Icon name={categoryIcons[category]} size={16} />
        </span>
        {label}
      </div>
      {children}
    </div>
  );
}

export function AboutPage() {
  const operationalTools = tools.filter(
    (tool) => tool.implementationStatus === "operational",
  );
  const activeCategories = categories.filter((category) =>
    operationalTools.some((tool) => tool.category === category.id),
  );
  const featuredSlugs: Record<CategoryId, string> = {
    developer: "json-formatter",
    text: "word-counter",
    seo: "meta-tag-generator",
    image: "image-compressor",
    pdf: "pdf-merger",
    calculators: "date-difference-calculator",
  };
  const featuredTools = activeCategories.flatMap((category) =>
    operationalTools.filter(
      (tool) =>
        tool.category === category.id && tool.slug === featuredSlugs[category.id],
    ),
  );

  return (
    <div className="about-page">
      <DesignHeader />
      <main id="main-content" tabIndex={-1}>
        <section className="hero ph about-hero">
          <div className="wrap">
            <nav className="bcr" aria-label="Breadcrumb">
              <Link href="/">
                <Icon name="home" size={14} />
                Home
              </Link>
              <Icon name="chev" size={14} />
              <span aria-current="page">About</span>
            </nav>
            <nav className="about-section-nav" aria-label="About page sections">
              {sectionLinks.map(([label, id]) => (
                <a key={id} href={`#${id}`}>
                  {label}
                </a>
              ))}
            </nav>
            <div className="cg about-hero-grid">
              <div className="about-hero-copy">
                <h1>About SpiffyTool</h1>
                <p className="lead">
                  SpiffyTool brings practical browser-based tools together for
                  everyday digital tasks. Open a utility and get to work without
                  installing software or creating an account.
                </p>
                <div className="about-actions">
                  <Link href="/tools" className="btn pr">
                    Explore All Tools <Icon name="arrow" size={16} />
                  </Link>
                  <a href="#about-mission" className="btn">
                    Discover Our Mission
                  </a>
                </div>
              </div>
              <div
                className="about-visual-grid"
                role="img"
                aria-label="Sample tasks in the SpiffyTool toolkit"
              >
                <HeroVisualCard category="developer" label="JSON Formatter">
                  <div className="about-code">
                    <span>{"{"}</span>
                    <span>
                      &nbsp;&nbsp;&quot;valid&quot;: <b>true</b>
                    </span>
                    <span>{"}"}</span>
                  </div>
                </HeroVisualCard>
                <HeroVisualCard category="text" label="Word Counter">
                  <div className="about-number">128</div>
                  <div className="about-lines">
                    <i className="long" />
                    <i className="short" />
                  </div>
                </HeroVisualCard>
                <HeroVisualCard category="seo" label="Meta Tag Generator">
                  <div className="about-lines">
                    <i className="long" />
                    <i />
                    <i className="short" />
                  </div>
                </HeroVisualCard>
                <HeroVisualCard category="image" label="Image Compressor">
                  <div className="about-image-art" />
                </HeroVisualCard>
                <HeroVisualCard category="pdf" label="PDF Merger">
                  <div className="about-lines">
                    <i className="long" />
                    <i />
                    <i />
                    <i className="short" />
                  </div>
                </HeroVisualCard>
                <HeroVisualCard
                  category="calculators"
                  label="Date Difference Calculator"
                >
                  <div className="about-keypad">
                    {Array.from({ length: 9 }, (_, index) => (
                      <i key={index} />
                    ))}
                  </div>
                </HeroVisualCard>
              </div>
            </div>
          </div>
        </section>

        <section id="about-story">
          <div className="wrap">
            <div className="ed about-story-grid">
              <div>
                <span className="eyebrow">WHY SpiffyTool EXISTS</span>
                <h2>What Is SpiffyTool?</h2>
              </div>
              <div className="about-story-copy">
                <p>
                  SpiffyTool is an organized collection of online utilities for
                  working with code, text, website metadata, images, PDFs,
                  dates, and matrices. It gives you one place to find a tool for a quick task.
                </p>
                <p>
                  Choose a category, open an available tool, and add your text,
                  file, or settings. Each tool shows the options relevant to
                  that task.
                </p>
                <div className="cmp about-workflows">
                  <div className="ide">
                    <div className="ih">
                      <i />
                      <i />
                      <i />
                      <span>Common tasks</span>
                    </div>
                    <div className="about-workflow-tags">
                      {[
                        "Read structured data",
                        "Check a draft’s length",
                        "Prepare search metadata",
                      ].map((item) => (
                        <span className="tag about-dashed-tag" key={item}>
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="ide">
                    <div className="ih">
                      <i />
                      <i />
                      <i />
                      <span>SpiffyTool workspace</span>
                    </div>
                    <div className="about-workflow-tags">
                      {[
                        "JSON Formatter",
                        "Word Counter",
                        "Meta Tag Generator",
                      ].map((item) => (
                        <span className="tag" key={item}>
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="about-mission" className="about-condensed-section">
          <div className="wrap">
            <SectionHeading eyebrow="OUR PURPOSE" title="What Drives Us" />
            <div className="cmp about-purpose-grid">
              <FeatureCard icon="target" title="Our Mission">
                Make everyday digital tasks easier with straightforward
                utilities that run in a browser, without extra installations or
                accounts.
              </FeatureCard>
              <FeatureCard icon="compass" title="Our Vision" color="#8B5CF6">
                Expand the toolkit over time and improve usability and
                accessibility, with clear descriptions of what each tool can do.
              </FeatureCard>
            </div>
          </div>
        </section>

        <section id="about-values" className="about-condensed-section">
          <div className="wrap">
            <SectionHeading
              eyebrow="OUR PRINCIPLES"
              title="Why Use SpiffyTool?"
            />
            <div className="fcg f3 about-values-grid">
              {values.map(([icon, title, description]) => (
                <FeatureCard key={title} icon={icon} title={title}>
                  {description}
                </FeatureCard>
              ))}
            </div>
          </div>
        </section>

        <section id="about-categories" className="about-condensed-section">
          <div className="wrap">
            <div className="about-ecosystem-head">
              <div className="sh">
                <h2>Tools You Can Use Today</h2>
                <p>Browse by task to find the utility you need.</p>
              </div>
              <Link href="/tools" className="btn">
                View All Tools
              </Link>
            </div>
            <div className="about-category-grid">
              {activeCategories.map((category) => {
                const count = operationalTools.filter(
                  (tool) => tool.category === category.id,
                ).length;
                return (
                  <Link
                    key={category.id}
                    href={`/tools/category/${category.id}`}
                    className={`bc about-category-card about-category-${category.id}`}
                    style={colorStyle(category.color)}
                  >
                    <span className="about-watermark">
                      <Icon name={categoryIcons[category.id]} size={96} />
                    </span>
                    <div className="about-category-top">
                      <span className="cico">
                        <Icon name={categoryIcons[category.id]} size={22} />
                      </span>
                    </div>
                    <h3>{category.name}</h3>
                    <p>{categoryDescriptions[category.id]}</p>
                    <span className="go">
                      {count} available {count === 1 ? "tool" : "tools"}{" "}
                      <Icon name="arrow" size={18} />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <section className="about-condensed-section">
          <div className="wrap">
            <SectionHeading
              eyebrow="EVERYDAY USE"
              title="Who Can Use SpiffyTool?"
            />
            <div className="fcg about-audience-grid">
              {audiences.map(([color, icon, title, description]) => (
                <FeatureCard
                  key={title}
                  icon={icon}
                  title={title}
                  color={color}
                >
                  {description}
                </FeatureCard>
              ))}
            </div>
          </div>
        </section>

        <section id="privacy" className="about-condensed-section">
          <div className="wrap">
            <div className="about-privacy-panel">
              <div className="ed about-privacy-grid">
                <div>
                  <span className="eyebrow">PRIVACY BY DESIGN</span>
                  <h2>How SpiffyTool Processes Your Input</h2>
                  <p>
                    The current tools process supported inputs in your browser.
                    For example, Image Compressor and PDF Merger work with files
                    you select locally and generate the downloads on your
                    device.
                  </p>
                  <Link href="/privacy-policy" className="about-text-link">
                    Read our Privacy Policy{" "}
                    <Icon name="arrow" size={16} />
                  </Link>
                </div>
                <aside id="privacy-note" className="about-privacy-note">
                  <span className="cico">
                    <Icon name="shieldCheck" size={28} />
                  </span>
                  <h3>Ordinary Website Requests</h3>
                  <p>
                    Pages and assets still load over the network. Site search
                    terms can appear in request URLs, and theme, favorites, and
                    recent tool IDs can be saved in your browser.
                  </p>
                </aside>
              </div>
            </div>
          </div>
        </section>

        <section id="about-roadmap" className="about-condensed-section">
          <div className="wrap">
            <SectionHeading
              eyebrow="EXPLORE SPIFFYTOOL"
              title="Tools and Guides"
            />
            <div className="about-roadmap-grid">
              <article className="tc">
                <h3 className="about-status">Available Now</h3>
                <p className="about-roadmap-summary">
                  {operationalTools.length} working tools across{" "}
                  {activeCategories.length} active categories
                </p>
                <ul>
                  {activeCategories.map((category) => (
                    <li key={category.id}>
                      <span className="cico" style={colorStyle(category.color)}>
                        <Icon name={categoryIcons[category.id]} size={16} />
                      </span>
                      {category.name}
                    </li>
                  ))}
                </ul>
              </article>
              <article className="tc">
                <h3 className="about-status">Featured Tools</h3>
                <p className="about-roadmap-summary">
                  Try one tool from each category.
                </p>
                <ul>
                  {featuredTools.map((tool) => (
                    <li key={tool.slug}>
                      <Icon name="chev" size={16} />
                      <Link href={`/tools/${tool.slug}`}>{tool.name}</Link>
                    </li>
                  ))}
                </ul>
              </article>
              <article className="tc">
                <h3 className="about-status muted">Practical Guides</h3>
                <p>
                  SpiffyTool publishes step-by-step guides on topics such as
                  formatting JSON, reducing image size, and removing duplicate
                  lines.
                </p>
                <Link href="/blog" className="about-text-link">
                  Browse the SpiffyTool guides <Icon name="arrow" size={16} />
                </Link>
              </article>
            </div>
          </div>
        </section>

        <section id="about-feedback" className="about-condensed-section">
          <div className="wrap">
            <div className="about-feedback">
              <div>
                <h2>Contact and Feedback</h2>
                <p>
                  Use our contact form to ask a question, report a problem, or
                  suggest a tool.
                </p>
              </div>
              <div className="about-actions">
                <Link className="btn" href="/contact">
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="about-final-section">
          <div className="wrap">
            <div className="cta about-cta">
              <span className="mono-d about-mono-left">{"{ }"}</span>
              <span className="mono-d about-mono-right">&lt;/&gt;</span>
              <h2>Find Your Next Tool</h2>
              <p>
                Open the tools directory and choose an available utility for
                your task.
              </p>
              <Link href="/tools" className="btn w">
                Explore All Tools
              </Link>
              <Link href="#about-categories" className="sl">
                Browse Categories
              </Link>
            </div>
          </div>
        </section>
      </main>
      <DesignFooter />
    </div>
  );
}
