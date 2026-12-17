import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";
import { articles } from "../src/data/articles.ts";
import { categories, plannedCategoryTools, tools } from "../src/data/tools.ts";

const base = process.env.QA_BASE_URL ?? "http://127.0.0.1:3199";
const origin = process.env.QA_SITE_ORIGIN ?? base;
const preview = process.env.QA_PREVIEW === "1";
const widths = [1440, 1024, 768, 390, 375, 320];
const operational = tools.filter(
  (tool) => tool.implementationStatus === "operational",
);
const planned = [
  ...tools.filter((tool) => tool.implementationStatus !== "operational"),
  ...plannedCategoryTools,
];
const published = articles.filter(
  (article) => article.status === "published" && article.content?.length,
);
const draft = articles.filter((article) => !published.includes(article));
const categoryPaths = categories.map(({ id }) => "/tools/category/" + id);
const toolPaths = operational.map(({ slug }) => "/tools/" + slug);
const articlePaths = published.map(({ slug }) => "/blog/" + slug);
const excluded = [
  "/privacy-policy",
  "/terms-and-conditions",
  "/disclaimer",
  "/search",
];
const eligible = [
  "/",
  "/about",
  "/contact",
  "/tools",
  "/blog",
  ...categoryPaths,
  ...toolPaths,
  ...articlePaths,
];
const routes = [...eligible, ...excluded];
const unavailable = [
  ...planned.map(({ slug }) => "/tools/" + slug),
  ...draft.map(({ slug }) => "/blog/" + slug),
];
const failures = [];
const report = {
  origin,
  preview,
  widths,
  routes: {},
  unavailable: {},
  keyboard: [],
  failures,
};
const check = (value, label) => {
  if (!value) failures.push(label);
};
function checkSchemaOrigin(node, route) {
  for (const [key, value] of Object.entries(node)) {
    if (value && typeof value === "object") checkSchemaOrigin(value, route);
    if (
      ["url", "item", "@id", "image", "mainEntityOfPage"].includes(key) &&
      typeof value === "string" &&
      value.startsWith("http")
    ) {
      check(
        new URL(value).origin === origin,
        route + " JSON-LD " + key + " origin",
      );
    }
  }
}

const browser = await chromium.launch(
  process.env.QA_BROWSER_EXECUTABLE
    ? { executablePath: process.env.QA_BROWSER_EXECUTABLE }
    : { channel: process.env.QA_BROWSER_CHANNEL },
);

try {
  check(
    new Set(toolPaths).size === toolPaths.length,
    "unique operational tool slugs",
  );
  check(
    operational.every((tool) =>
      categories.some(({ id, active }) => active && id === tool.category),
    ),
    "operational category membership",
  );

  const sitemapResponse = await fetch(base + "/sitemap.xml");
  const robotsResponse = await fetch(base + "/robots.txt");
  const sitemap = [
    ...(await sitemapResponse.text()).matchAll(/<loc>([^<]+)<\/loc>/g),
  ].map(([, url]) => url);
  const robots = await robotsResponse.text();
  report.sitemap = sitemap;
  report.robots = robots;
  const absolute = (path) => new URL(path, origin).href;
  check(sitemapResponse.ok && sitemap.length === 30, "30 sitemap entries");
  check(
    sitemap.every((url) => new URL(url).origin === origin),
    "sitemap origin",
  );
  check(
    JSON.stringify(sitemap.map((url) => new URL(url).pathname).sort()) ===
      JSON.stringify([...eligible].sort()),
    "sitemap route membership",
  );
  check(
    robotsResponse.ok &&
      robots.includes("Allow: /") &&
      !robots.includes("Disallow: /"),
    "robots allow crawler access",
  );
  check(
    preview
      ? !robots.includes("Sitemap:")
      : robots.includes("Sitemap: " + absolute("/sitemap.xml")),
    "robots sitemap behavior",
  );

  await Promise.all(
    unavailable.map(async (path) => {
      const response = await fetch(base + path);
      report.unavailable[path] = response.status;
      await response.body?.cancel();
      check(response.status === 404, path + " genuine 404");
    }),
  );

  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({
      colorScheme: theme,
      reducedMotion: "reduce",
    });
    await context.addInitScript(
      (selected) => localStorage.setItem("theme", selected),
      theme,
    );
    const workers = Array.from({ length: 3 }, async (_, index) => {
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      for (const route of routes.filter(
        (_, position) => position % 3 === index,
      )) {
        errors.length = 0;
        await page.setViewportSize({ width: 1440, height: 900 });
        const response = await page.goto(base + route);
        check(response?.status() === 200, route + " status");
        if (preview)
          check(
            response?.headers()["x-robots-tag"]?.includes("noindex"),
            route + " preview header",
          );
        const entry = (report.routes[route] ??= {});
        const result = (entry[theme] = { overflow: {}, axe: [], errors: [] });
        await page
          .locator(theme === "dark" ? "html.dark" : "html.light")
          .waitFor();
        if (theme === "light") {
          entry.seo = await page.evaluate(
            (html) => {
              const document = new DOMParser().parseFromString(
                html,
                "text/html",
              );
              const readMeta = (selector) =>
                document.querySelector(selector)?.content;
              return {
                title: document.title,
                description: readMeta('meta[name="description"]'),
                canonical: document
                  .querySelector('link[rel="canonical"]')
                  ?.getAttribute("href"),
                robots: readMeta('meta[name="robots"]'),
                ogUrl: readMeta('meta[property="og:url"]'),
                ogImage: readMeta('meta[property="og:image"]'),
                twitterImage: readMeta('meta[name="twitter:image"]'),
                h1: [...document.querySelectorAll("h1")].map((node) =>
                  node.textContent.trim(),
                ),
                links: [
                  ...new Set(
                    [...document.querySelectorAll("a[href]")].map((a) =>
                      a.getAttribute("href"),
                    ),
                  ),
                ],
                schemas: [
                  ...document.querySelectorAll(
                    'script[type="application/ld+json"]',
                  ),
                ].map((tag) => JSON.parse(tag.textContent)),
                faqText: document
                  .querySelector("#main-content")
                  ?.textContent.replace(/\s+/g, " "),
              };
            },
            await response.text(),
          );
          const { seo } = entry;
          if (eligible.includes(route)) {
            check(seo.h1.length === 1 && seo.h1[0], route + " meaningful H1");
            check(
              seo.canonical &&
                new URL(seo.canonical).href === absolute(route) &&
                sitemap.some(
                  (url) => new URL(url).href === new URL(seo.canonical).href,
                ),
              route + " canonical and sitemap agreement",
            );
            check(
              seo.ogUrl && new URL(seo.ogUrl).href === absolute(route),
              route + " OG URL",
            );
            check(
              [seo.ogImage, seo.twitterImage].every(
                (url) => url && new URL(url).origin === origin,
              ),
              route + " social image origin",
            );
            if (preview)
              check(
                seo.robots?.includes("noindex"),
                route + " preview robots metadata",
              );
            else
              check(
                !seo.robots?.includes("noindex") &&
                  !response?.headers()["x-robots-tag"]?.includes("noindex"),
                route + " indexable",
              );
          } else {
            check(
              seo.robots?.includes("noindex"),
              route + " page-level noindex",
            );
          }
          for (const schema of seo.schemas) {
            check(
              schema["@context"] === "https://schema.org" &&
                (schema["@type"] ||
                  schema["@graph"]?.every((node) => node["@type"])),
              route + " typed JSON-LD",
            );
            checkSchemaOrigin(schema, route);
            if (schema["@type"] !== "FAQPage") continue;
            for (const { name, acceptedAnswer } of schema.mainEntity) {
              const normalized = (text) => text.trim().replace(/\s+/g, " ");
              check(
                [name, acceptedAnswer.text].every((text) =>
                  seo.faqText.includes(normalized(text)),
                ),
                route + " FAQ parity " + name,
              );
            }
          }
          delete seo.faqText;
        }
        result.axe = (await new AxeBuilder({ page }).analyze()).violations.map(
          ({ id, impact, nodes }) => ({
            id,
            impact,
            nodes: nodes.map(({ target, failureSummary }) => ({
              target,
              failureSummary,
            })),
          }),
        );
        check(
          !result.axe.some(
            ({ impact }) => impact === "critical" || impact === "serious",
          ),
          route + " " + theme + " serious/critical Axe",
        );
        for (const width of widths) {
          await page.setViewportSize({ width, height: 900 });
          result.overflow[width] = await page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth,
          );
          check(
            result.overflow[width] === 0,
            route + " " + theme + " overflow at " + width,
          );
        }
        result.errors = [...errors];
        check(
          result.errors.length === 0,
          route + " " + theme + " browser errors",
        );
      }
      await page.close();
    });
    await Promise.all(workers);
    await context.close();
  }

  for (const field of ["title", "description"]) {
    const values = eligible.map((route) => report.routes[route].seo[field]);
    check(
      values.every(Boolean) && new Set(values).size === values.length,
      "unique eligible " + field,
    );
  }
  const incoming = new Set();
  for (const route of routes) {
    const links = report.routes[route].seo.links;
    for (const href of links.filter(
      (href) => href.startsWith("/") && !href.startsWith("//"),
    )) {
      const path = new URL(href, base).pathname;
      check(
        !unavailable.includes(path),
        route + " links to unavailable " + path,
      );
      check(
        routes.includes(path),
        route + " has unknown internal link " + path,
      );
      if (path !== route) incoming.add(path);
    }
  }
  check(
    eligible.every((route) => incoming.has(route)),
    "no orphan eligible pages",
  );
  for (const tool of operational) {
    const route = "/tools/category/" + tool.category;
    check(
      report.routes[route].seo.links.includes("/tools/" + tool.slug),
      tool.slug + " discoverable in category",
    );
  }

  const page = await browser.newPage({
    viewport: { width: 320, height: 800 },
    reducedMotion: "reduce",
  });
  const keyboard = async (label, run) => {
    try {
      await run();
      report.keyboard.push({ label, pass: true });
    } catch (error) {
      report.keyboard.push({ label, pass: false, error: error.message });
      failures.push(label);
    }
  };
  const active = () =>
    page.evaluate(
      () =>
        document.activeElement?.getAttribute("aria-label") ??
        document.activeElement?.id,
    );
  const trigger = page.getByRole("button", { name: "Open menu" });
  const dialog = page.getByRole("dialog", { name: "Mobile navigation" });
  await keyboard("skip link is first and focuses main", async () => {
    await page.goto(base + "/");
    await page.keyboard.press("Tab");
    assert.equal(
      await page.evaluate(() => document.activeElement?.textContent),
      "Skip to main content",
    );
    await page.keyboard.press("Enter");
    assert.equal(await active(), "main-content");
  });
  await keyboard(
    "mobile menu traps focus and blocks scrolling until Escape",
    async () => {
      await trigger.focus();
      await page.keyboard.press("Enter");
      await dialog.waitFor();
      assert.equal(await trigger.getAttribute("aria-expanded"), "true");
      assert.equal(await active(), "Close menu");
      assert.equal(
        await page
          .locator("html")
          .evaluate((node) => getComputedStyle(node).overflow),
        "hidden",
      );
      const count = await dialog.locator("a[href], button").count();
      for (const key of ["Tab", "Shift+Tab"]) {
        for (let i = 0; i < count + 1; i++) {
          await page.keyboard.press(key);
          assert(
            await dialog.evaluate((node) =>
              node.contains(document.activeElement),
            ),
          );
        }
      }
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      await page.waitForFunction(
        () =>
          document.querySelector(".burger")?.getAttribute("aria-expanded") ===
          "false",
      );
      assert.equal(await active(), "Open menu");
      assert.notEqual(
        await page
          .locator("html")
          .evaluate((node) => getComputedStyle(node).overflow),
        "hidden",
      );
    },
  );
  await keyboard("mobile menu closes at the desktop breakpoint", async () => {
    await trigger.click();
    await page.setViewportSize({ width: 1024, height: 800 });
    await dialog.waitFor({ state: "hidden" });
  });
  await keyboard("mobile menu closes after navigation", async () => {
    await page.setViewportSize({ width: 320, height: 800 });
    await trigger.click();
    await dialog.getByRole("link", { name: "All Tools" }).click();
    await page.waitForURL("**/tools");
    await dialog.waitFor({ state: "hidden" });
  });
  await page.close();
} finally {
  await browser.close();
  await mkdir("qa", { recursive: true });
  const evidence = process.env.QA_PHASE3_REPORT ?? "qa/phase3.json";
  await writeFile(evidence, JSON.stringify(report, null, 2) + "\n");
  console.log(evidence, "checks failed:", failures.length);
  if (failures.length) {
    console.log(failures.join("\n"));
    process.exitCode = 1;
  }
}
