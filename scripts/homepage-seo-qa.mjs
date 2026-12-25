import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";
import { articles } from "../src/data/articles.ts";
import { categories, tools, plannedCategoryTools } from "../src/data/tools.ts";

const base = process.env.QA_BASE_URL ?? "http://127.0.0.1:3199";
const origin = process.env.QA_SITE_ORIGIN ?? base;
const preview = process.env.QA_PREVIEW === "1";
const operational = tools.filter(
  (tool) => tool.implementationStatus === "operational",
);
const unavailable = [
  ...tools.filter((tool) => !operational.includes(tool)),
  ...plannedCategoryTools,
].map(({ slug }) => "/tools/" + slug);
unavailable.push(
  ...articles
    .filter(
      (article) => article.status !== "published" || !article.content?.length,
    )
    .map(({ slug }) => "/blog/" + slug),
);
const published = articles.filter(
  (article) => article.status === "published" && article.content?.length,
);
const guides = published
  .toSorted((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  .slice(0, 3)
  .map((article) => article.slug);
const title = "Free Online Tools for Everyday Tasks";
const description =
  "Use free online tools to format code, edit text, generate SEO tags, compress images, merge PDFs and calculate date differences. No signup required.";
const browser = await chromium.launch(
  process.env.QA_BROWSER_EXECUTABLE
    ? { executablePath: process.env.QA_BROWSER_EXECUTABLE }
    : { channel: process.env.QA_BROWSER_CHANNEL },
);
const evidence = {
  base,
  origin,
  preview,
  browser: browser.version(),
  node: process.version,
  errors: [],
  checks: {},
  responsive: [],
  themes: [],
  performance: [],
};

async function watch(context) {
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(60000);
  page.on("pageerror", (error) =>
    evidence.errors.push({ url: page.url(), message: error.message }),
  );
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) {
      evidence.errors.push({
        url: page.url(),
        level: message.type(),
        message: message.text(),
      });
    }
  });
  return page;
}

async function check(name, run) {
  try {
    evidence.checks[name] = { passed: true, detail: await run() };
  } catch (error) {
    evidence.checks[name] = { passed: false, error: error.stack };
  }
}

const inView = { width: 1440, height: 900 };
const countWords = (value) =>
  [...value.matchAll(/[\p{L}\p{N}]+(?:[’'‑-][\p{L}\p{N}]+)*/gu)].length;

async function capturePerformance() {
  const context = await browser.newContext({
    viewport: inView,
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  await context.addInitScript(() => {
    window.homeMetrics = { lcp: [], cls: [], longTasks: [] };
    for (const [type, key] of [
      ["largest-contentful-paint", "lcp"],
      ["layout-shift", "cls"],
      ["longtask", "longTasks"],
    ]) {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.hadRecentInput) continue;
          window.homeMetrics[key].push({
            time: entry.startTime,
            duration: entry.duration,
            value: entry.value,
            element: entry.element?.tagName,
          });
        }
      }).observe({ type, buffered: true });
    }
  });
  const page = await watch(context);
  await page.goto(base);
  await page.waitForTimeout(2200);
  const sample = await page.evaluate(() => ({
    metrics: window.homeMetrics,
    navigation: performance
      .getEntriesByType("navigation")
      .map((entry) => entry.toJSON()),
    resources: performance.getEntriesByType("resource").map((entry) => ({
      url: entry.name,
      type: entry.initiatorType,
      transfer: entry.transferSize,
      encoded: entry.encodedBodySize,
      decoded: entry.decodedBodySize,
    })),
  }));
  await context.close();
  return sample;
}

try {
  const context = await browser.newContext({
    viewport: inView,
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  const page = await watch(context);
  await check("metadata, initial HTML, structure and FAQ parity", async () => {
    const response = await page.goto(base);
    const html = await response.text();
    assert.equal(response.status(), 200);
    assert.match(html, /<h1[^>]*>Free Online Tools /);
    assert.match(html, /<h2[^>]*>Helpful Guides and Tutorials/);
    const home = await page.evaluate(() => ({
      title: document.title,
      canonical: document.querySelector('link[rel="canonical"]').href,
      lang: document.documentElement.lang,
      meta: Object.fromEntries(
        [...document.head.querySelectorAll("meta[name], meta[property]")].map(
          (m) => [m.name || m.getAttribute("property"), m.content],
        ),
      ),
      headings: [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => [
        h.tagName,
        h.innerText.replace(/\s+/g, " "),
        h.closest("section")?.id ||
          (h.closest("footer") ? "footer" : "final-cta"),
      ]),
      rawH1: document.querySelector("h1").textContent,
      content: [...document.querySelectorAll("main > section")].map((s) => ({
        id: s.id || "final-cta",
        text: s.innerText,
      })),
      schema: [
        ...document.querySelectorAll('script[type="application/ld+json"]'),
      ].map((script) => JSON.parse(script.textContent)),
      faq: [...document.querySelectorAll("#faq .qi")].map((item) => ({
        question: item.querySelector("button").innerText.trim(),
        answer: item.querySelector(".qa").textContent.trim(),
      })),
      links: [...document.querySelectorAll("a[href]")].map((link) =>
        link.getAttribute("href"),
      ),
    }));
    evidence.home = {
      ...home,
      status: response.status(),
      headers: response.headers(),
      initialBytes: Buffer.byteLength(html),
    };
    const counts = Object.fromEntries(
      home.content.map(({ id, text }) => [id, countWords(text)]),
    );
    evidence.wordCounts = {
      ...counts,
      main: Object.values(counts).reduce((sum, count) => sum + count, 0),
      supporting: ["about", "how", "blog", "faq"].reduce(
        (sum, id) => sum + counts[id],
        0,
      ),
      faqAll:
        countWords("Frequently Asked Questions") +
        home.faq.reduce(
          (sum, item) =>
            sum + countWords(item.question) + countWords(item.answer),
          0,
        ),
    };
    assert.equal(home.title, title + " | SpiffyTool");
    assert.equal(home.rawH1.replace(/\s+/g, " ").trim(), title);
    assert.equal(home.headings.filter(([tag]) => tag === "H1").length, 1);
    assert.deepEqual(
      home.headings
        .filter(([tag]) => tag === "H2")
        .map(([, heading]) => heading),
      [
        "Browse Tools by Category",
        "Popular Online Tools",
        "Explore Our Online Toolkit",
        "Why Use SpiffyTool?",
        "How to Use SpiffyTool",
        "Helpful Guides and Tutorials",
        "Frequently Asked Questions",
        "Find the Right Tool for Your Next Task",
      ],
    );
    assert.equal(home.content.length, 9);
    assert.equal(home.lang, "en");
    assert.equal(home.canonical, new URL("/", origin).href);
    assert.equal(home.meta.description, description);
    assert.equal(new URL(home.meta["og:url"]).href, home.canonical);
    for (const prefix of ["og", "twitter"]) {
      assert.equal(home.meta[prefix + ":title"], home.title);
      assert.equal(home.meta[prefix + ":description"], description);
      assert.equal(
        home.meta[prefix + ":image"],
        new URL("/spiffytool-social-preview.jpg", origin).href,
      );
    }
    if (preview) {
      assert.match(home.meta.robots, /noindex/);
      assert.match(response.headers()["x-robots-tag"], /noindex/);
    } else {
      assert.doesNotMatch(home.meta.robots ?? "", /noindex/);
      assert.doesNotMatch(response.headers()["x-robots-tag"] ?? "", /noindex/);
    }
    const ids = home.schema.flatMap((script) => script["@graph"] ?? []);
    assert.deepEqual(
      ids.map((entity) => entity["@type"]),
      ["Organization", "WebSite"],
    );
    assert.equal(ids[0]["@id"], origin + "/#organization");
    assert.equal(ids[1]["@id"], origin + "/#website");
    assert.equal(ids[1].publisher["@id"], ids[0]["@id"]);
    const faq = home.schema.find((script) => script["@type"] === "FAQPage");
    assert.equal(home.faq.length, 8);
    const normalize = (value) => value.replace(/\s+/g, " ").trim();
    assert.deepEqual(
      faq.mainEntity.map((item) => [
        normalize(item.name),
        normalize(item.acceptedAnswer.text),
      ]),
      home.faq.map((item) => [
        normalize(item.question),
        normalize(item.answer),
      ]),
    );
  });
  await check(
    "category counts, operational tools and published guides",
    async () => {
      const featured = [
        "json-formatter",
        "word-counter",
        "css-minifier",
        "meta-tag-generator",
        "case-converter",
        "url-slug-generator",
        "image-compressor",
        "pdf-merger",
      ];
      const cards = page.locator("#popular .tc");
      assert.deepEqual(
        await cards
          .locator("h3 a")
          .evaluateAll((links) =>
            links.map((link) => link.getAttribute("href")),
          ),
        featured.map(
          (id) => "/tools/" + operational.find((tool) => tool.id === id).slug,
        ),
      );
      assert.equal(
        await cards
          .getByRole("link", { name: "Use Tool: JSON Formatter", exact: true })
          .count(),
        1,
      );
      assert.deepEqual(
        await page
          .locator("#home-tool-results a")
          .evaluateAll((links) =>
            links.map((link) => link.getAttribute("href")).sort(),
          ),
        operational.map((tool) => "/tools/" + tool.slug).sort(),
      );
      const counts = {};
      for (const category of categories) {
        const count = operational.filter(
          (tool) => tool.category === category.id,
        ).length;
        const label = (
          await page
            .locator(`#categories a[href="/tools/category/${category.id}"] .go`)
            .innerText()
        ).trim();
        assert.equal(
          label,
          `Browse ${count} ${count === 1 ? "tool" : "tools"}`,
        );
        assert.deepEqual(
          await page
            .locator(`#mega a.t[href="/tools/category/${category.id}"] ~ .l > a`)
            .evaluateAll((links) =>
              links.map((link) => [link.textContent, link.getAttribute("href")]),
            ),
          operational
            .filter((tool) => tool.category === category.id)
            .slice(0, 3)
            .map((tool) => [tool.name, `/tools/${tool.slug}`]),
        );
        counts[category.id] = label;
      }
      assert.deepEqual(
        await page
          .locator("#blog article a")
          .evaluateAll((links) =>
            links.map((link) => link.getAttribute("href")),
          ),
        guides.map((slug) => "/blog/" + slug),
      );
      assert.deepEqual(
        await page.locator("#blog article h3").allTextContents(),
        guides.map(
          (slug) =>
            articles.find(
              (article) =>
                article.slug === slug && article.status === "published",
            ).title,
        ),
      );
      assert.equal(
        await page.locator("#blog article time[datetime]").count(),
        3,
      );
      assert.equal(
        await page.locator("#blog article img[loading=lazy]").count(),
        3,
      );
      return { counts, featured, guides };
    },
  );
  await check("crawl and exclusions", async () => {
    const links = [...new Set(evidence.home.links)].filter((link) =>
      link.startsWith("/"),
    );
    const paths = preview ? [] : [...links, ...unavailable];
    evidence.routes = Object.fromEntries(
      await Promise.all(
        paths.map(async (path) => {
          const response = await context.request.get(base + path, {
            maxRedirects: 0,
          });
          return [
            path,
            {
              status: response.status(),
              location: response.headers().location ?? null,
            },
          ];
        }),
      ),
    );
    if (!preview) {
      for (const path of links)
        assert.deepEqual(
          evidence.routes[path],
          { status: 200, location: null },
          path,
        );
      for (const path of unavailable)
        assert.equal(evidence.routes[path].status, 404, path);
    }
    const sitemap = await context.request.get(base + "/sitemap.xml");
    const robots = await context.request.get(base + "/robots.txt");
    const urls = [
      ...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g),
    ].map(([, url]) => url);
    const directives = await robots.text();
    evidence.crawl = {
      sitemapStatus: sitemap.status(),
      urls,
      robotsStatus: robots.status(),
      directives,
    };
    assert.equal(sitemap.status(), 200);
    assert.equal(robots.status(), 200);
    const expected = [
      "/", "/about", "/contact", "/tools", "/blog",
      ...categories.filter((c) => c.active).map((c) => "/tools/category/" + c.id),
      ...operational.map((tool) => "/tools/" + tool.slug),
      ...published.map((article) => "/blog/" + article.slug),
      ...(process.env.TOOLNEST_ENV === "release"
        ? ["/privacy-policy", "/terms-and-conditions", "/disclaimer"]
        : []),
    ];
    assert.deepEqual(urls.map((url) => new URL(url).pathname).sort(), expected.sort());
    assert(urls.some((url) => new URL(url).href === evidence.home.canonical));
    assert(urls.every((url) => new URL(url).origin === origin));
    assert.match(directives, /Allow: \//);
    assert.equal(directives.includes("Sitemap:"), !preview);
    return {
      httpDestinations: preview ? 0 : links.length,
      excluded: preview ? 0 : unavailable.length,
      sitemap: urls.length,
    };
  });
  if (!preview) {
    await check("filter, favorite and FAQ controls", async () => {
      const filters = page.getByRole("group", {
        name: "Filter tools by category",
      });
      for (const category of categories) {
        const button = filters.getByRole("button", {
          name: category.shortName,
          exact: true,
        });
        await button.focus();
        await page.keyboard.press("Space");
        await filters
          .getByRole("button", {
            name: category.shortName,
            exact: true,
            pressed: true,
          })
          .waitFor();
        assert.equal(
          await filters.getByRole("button", { pressed: true }).count(),
          1,
        );
        assert.equal(
          await page.locator("#home-tool-results a").count(),
          operational.filter((tool) => tool.category === category.id).length,
        );
        assert(
          await button.evaluate(
            (element) => element === document.activeElement,
          ),
        );
      }
      const heart = page.getByRole("button", {
        name: "Favorite JSON Formatter",
        exact: true,
      });
      await heart.click();
      await page.waitForFunction(() =>
        localStorage.getItem("toolnest:favorites")?.includes("json-formatter"),
      );
      await page.reload();
      await page.locator('#popular button[aria-pressed="true"]').waitFor();
      assert.equal(await heart.getAttribute("aria-pressed"), "true");
      const question = page.getByRole("button", {
        name: "Are there file-size or input limits?",
      });
      const answer = page.locator(
        "#" + (await question.getAttribute("aria-controls")),
      );
      assert.equal(await answer.isVisible(), false);
      await question.focus();
      await page.keyboard.press("Enter");
      assert.equal(await question.getAttribute("aria-expanded"), "true");
      assert(await answer.isVisible());
      await page.keyboard.press("Enter");
      assert.equal(await question.getAttribute("aria-expanded"), "false");
      assert.equal(await answer.isVisible(), false);
      return {
        keyboardFilters: categories.length,
        favoritePersisted: true,
        faqExpandedAndCollapsed: true,
      };
    });
    await check("search shortcuts and submissions", async () => {
      const input = page.getByRole("textbox", { name: "Search for a tool" });
      const steps = [];
      for (const shortcut of ["Control+k", "Meta+k"]) {
        await page.goto(base);
        await page.locator("#popular .fav").first().click();
        await page.keyboard.press(shortcut);
        assert(
          await input.evaluate((element) => element === document.activeElement),
          shortcut,
        );
        steps.push(shortcut);
      }
      for (const query of [
        "JSON Formatter",
        "",
        "  ",
        "qzqz_no_match",
        "JSON & CSS + ñ",
      ]) {
        await page.goto(base);
        await input.fill(query);
        await input.press("Enter");
        const expected = new URL("/tools", base);
        if (query.trim()) expected.search = "q=" + encodeURIComponent(query);
        await page.waitForURL(expected.href);
        if (query === "JSON Formatter")
          await page
            .getByRole("heading", { name: query, exact: true })
            .waitFor();
        if (query === "qzqz_no_match")
          await page.getByText("No tools found", { exact: true }).waitFor();
        steps.push(expected.pathname + expected.search);
      }
      await page.goto(base);
      await page
        .locator(".pop")
        .getByRole("button", { name: "Word Counter", exact: true })
        .click();
      await page.waitForURL(base + "/tools?q=Word%20Counter");
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(base);
      await input.fill("PDF Merger");
      await page
        .locator(".hero")
        .getByRole("button", { name: "Search", exact: true })
        .click();
      await page.waitForURL(base + "/tools?q=PDF%20Merger");
      await page
        .getByRole("heading", { name: "PDF Merger", exact: true })
        .waitFor();
      return [...steps, "popular suggestion", "320px submit"];
    });
    await check("skip link and mobile navigation", async () => {
      await page.goto(base);
      await page.keyboard.press("Tab");
      const skip = page.getByRole("link", { name: "Skip to main content" });
      assert(
        await skip.evaluate((element) => element === document.activeElement),
      );
      const outline = await skip.evaluate(
        (element) => getComputedStyle(element).outline,
      );
      const focusStyle = await skip.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          width: style.outlineWidth,
          style: style.outlineStyle,
        };
      });
      assert.equal(focusStyle.style, "solid");
      assert.ok(parseFloat(focusStyle.width) >= 2);
      await page.keyboard.press("Enter");
      assert(
        await page
          .locator("main")
          .evaluate((element) => element === document.activeElement),
      );
      const opener = page.getByRole("button", { name: "Open menu" });
      await opener.click();
      const close = page.getByRole("button", { name: "Close menu" });
      assert(
        await close.evaluate((element) => element === document.activeElement),
      );
      await page.keyboard.press("Control+k");
      assert(
        await close.evaluate((element) => element === document.activeElement),
      );
      await page.keyboard.press("Escape");
      assert(
        await opener.evaluate((element) => element === document.activeElement),
      );
      await opener.click();
      await page
        .getByRole("dialog")
        .getByRole("link", { name: "Blog", exact: true })
        .click();
      await page.waitForURL(base + "/blog");
      assert.equal(await page.getByRole("dialog").isVisible(), false);
      return {
        outline,
        focusedMain: true,
        dialogFocusRestored: true,
        dialogClosedOnNavigation: true,
      };
    });
    for (const theme of ["light", "dark"]) {
      for (const width of [1440, 1024, 768, 390, 375, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({
          colorScheme: theme,
          reducedMotion: "reduce",
        });
        await page.goto(base);
        const result = await new AxeBuilder({ page }).analyze();
        const dims = await page.evaluate(() => ({
          viewport: document.documentElement.clientWidth,
          document: document.documentElement.scrollWidth,
          theme: document.documentElement.style.colorScheme,
          animation: getComputedStyle(document.querySelector(".fl"))
            .animationName,
          searchWidth: document
            .querySelector(".hero input")
            .getBoundingClientRect().width,
          h1Height: document.querySelector("h1").getBoundingClientRect().height,
        }));
        const searchNamed =
          (await page
            .locator(".hero")
            .getByRole("button", { name: "Search", exact: true })
            .count()) === 1;
        evidence.responsive.push({
          width,
          requestedTheme: theme,
          ...dims,
          searchNamed,
          violations: result.violations.map(({ id, impact, nodes }) => ({
            id,
            impact,
            targets: nodes.map((node) => node.target),
          })),
          incomplete: result.incomplete.map(({ id }) => id),
        });
      }
    }
    await check("12 responsive and Axe states", () => {
      assert.equal(evidence.responsive.length, 12);
      for (const result of evidence.responsive) {
        assert.equal(result.viewport, result.document);
        assert.equal(result.theme, result.requestedTheme);
        assert.equal(result.animation, "none");
        assert(result.searchNamed);
        assert.deepEqual(result.violations, [], JSON.stringify(result));
      }
    });
    for (const [system, saved] of [
      ["light", null],
      ["dark", null],
      ["light", "dark"],
      ["dark", "light"],
    ]) {
      const state = await browser.newContext({
        colorScheme: system,
        storageState: saved
          ? {
              cookies: [],
              origins: [
                {
                  origin: base,
                  localStorage: [{ name: "theme", value: saved }],
                },
              ],
            }
          : undefined,
      });
      await state.addInitScript(() => {
        new MutationObserver(() => {
          const scheme = document.documentElement?.style.colorScheme;
          if (scheme && !window.homeFirstTheme)
            window.homeFirstTheme = { scheme, time: performance.now() };
        }).observe(document, {
          subtree: true,
          attributes: true,
          attributeFilter: ["style", "class"],
        });
      });
      const testPage = await watch(state);
      await testPage.goto(base);
      await testPage.waitForFunction(
        () => performance.getEntriesByName("first-paint").length > 0,
      );
      const timing = await testPage.evaluate(() => ({
        resolved: document.documentElement.style.colorScheme,
        initial: window.homeFirstTheme,
        firstPaint: performance.getEntriesByName("first-paint")[0].startTime,
      }));
      evidence.themes.push({ system, saved, ...timing });
      await state.close();
    }
    await check("initial theme and switch persistence", async () => {
      for (const theme of evidence.themes) {
        const expected = theme.saved ?? theme.system;
        assert.equal(theme.resolved, expected);
        assert.equal(theme.initial.scheme, expected);
        assert(theme.initial.time <= theme.firstPaint, JSON.stringify(theme));
      }
      await page.goto(base);
      const before = await page.evaluate(
        () => document.documentElement.style.colorScheme,
      );
      const next = before === "light" ? "dark" : "light";
      await page.getByRole("button", { name: "Toggle dark mode" }).click();
      await page.waitForFunction(
        (theme) => localStorage.getItem("theme") === theme,
        next,
      );
      await page.reload();
      assert.equal(
        await page.evaluate(() => document.documentElement.style.colorScheme),
        next,
      );
      return { before, saved: next };
    });
    if (process.env.QA_PERFORMANCE === "1") {
      for (let sample = 0; sample < 3; sample++)
        evidence.performance.push(await capturePerformance());
    }
    await check("no console errors or hydration errors", () =>
      assert.deepEqual(
        evidence.errors.filter((item) => item.level !== "warning"),
        [],
      ),
    );
  }
} finally {
  await browser.close();
  await writeFile(
    process.env.QA_HOME_REPORT ?? "qa/homepage-seo-final-evidence.json",
    JSON.stringify(evidence, null, 2) + "\n",
  );
  const failed = Object.entries(evidence.checks).filter(
    ([, result]) => !result.passed,
  );
  for (const [name, result] of failed) console.error(name, result.error);
  console.log(
    "Homepage checks",
    Object.keys(evidence.checks).length,
    "failed",
    failed.length,
  );
  if (failed.length) process.exitCode = 1;
}
