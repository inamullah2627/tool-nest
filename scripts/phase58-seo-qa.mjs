import assert from "node:assert/strict";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { chromium } from "playwright";
import { tools, categories } from "../src/data/tools.ts";
import { articles } from "../src/data/articles.ts";

// Parse exported HTML with scripts disabled: metadata checks must not depend on hydration.
const stage = process.argv[2] ?? "final";
const root = stage === "baseline" ? "qa/phase58/baseline/export" : "out";
const operational = tools.filter(
  (tool) => tool.implementationStatus === "operational",
);
const routes = [
  "/",
  "/tools",
  ...categories.filter((c) => c.active).map((c) => `/tools/category/${c.id}`),
  ...operational.map((t) => `/tools/${t.slug}`),
  ...articles
    .filter((a) => a.status === "published" && a.content?.length)
    .map((a) => `/blog/${a.slug}`),
];
const browser = await chromium.launch();
const report = { stage, routes: {}, failures: [], links: 0 };
const check = (condition, message) => {
  if (!condition) report.failures.push(message);
};
try {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const sitemap = await readFile(`${root}/sitemap.xml`, "utf8");
  const robots = await readFile(`${root}/robots.txt`, "utf8");
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  check(new Set(urls).size === urls.length, "Duplicate sitemap URL");
  const origin = new URL(urls[0]).origin;
  report.origin = origin;
  report.sitemapUrls = urls;
  report.robots = robots;
  check(
    /Allow: \//.test(robots) && robots.includes(`${origin}/sitemap.xml`),
    "robots rules/sitemap",
  );
  const files = await readdir(root, { recursive: true });
  report.htmlRoutes = files
    .filter((f) => f.endsWith(".html"))
    .map((f) => f.replaceAll("\\", "/"))
    .sort();
  const seenTitles = new Set(),
    seenDescriptions = new Set(),
    links = new Set();
  for (const route of routes) {
    const html = await readFile(
      `${root}${route === "/" ? "/index" : route}.html`,
      "utf8",
    );
    await page.route("**/*", (r) => r.abort());
    await page.setContent(html);
    const data = await page.evaluate(() => {
      const schemas = [
        ...document.querySelectorAll('script[type="application/ld+json"]'),
      ].map((s) => JSON.parse(s.textContent));
      const main = document.querySelector("main");
      const text = main?.textContent.replace(/\s+/g, " ").trim();
      return {
        title: document.title,
        descriptions: [
          ...document.querySelectorAll('meta[name="description"]'),
        ].map((m) => m.content),
        canonicals: [...document.querySelectorAll('link[rel="canonical"]')].map(
          (m) => m.getAttribute("href"),
        ),
        robots: [
          ...document.querySelectorAll(
            'meta[name="robots"],meta[name="googlebot"]',
          ),
        ].map((m) => m.content),
        h1: [...document.querySelectorAll("h1")].map((h) => h.textContent),
        schemas,
        text,
        links: [...document.querySelectorAll("a[href]")].map((a) =>
          a.getAttribute("href"),
        ),
      };
    });
    report.routes[route] = data;
    check(data.h1.length === 1, `${route}: H1 count`);
    check(
      data.title && !seenTitles.has(data.title),
      `${route}: missing/duplicate title`,
    );
    check(
      data.descriptions.length === 1 &&
        data.descriptions[0] &&
        !seenDescriptions.has(data.descriptions[0]),
      `${route}: missing/duplicate description`,
    );
    seenTitles.add(data.title);
    seenDescriptions.add(data.descriptions[0]);
    check(
      JSON.stringify(data.canonicals) ===
        JSON.stringify([`${origin}${route === "/" ? "" : route}`]),
      `${route}: canonical`,
    );
    check(
      data.robots.every((r) => !/noindex|nofollow/i.test(r)),
      `${route}: robots restriction`,
    );
    check(
      urls.includes(`${origin}${route === "/" ? "" : route}`),
      `${route}: sitemap missing`,
    );
    check(data.schemas.length > 0, `${route}: missing schema`);
    for (const schema of data.schemas) {
      check(
        schema["@context"] === "https://schema.org" &&
          (!!schema["@type"] || Array.isArray(schema["@graph"])),
        `${route}: schema context/type`,
      );
      if (schema["@type"] === "FAQPage")
        for (const faq of schema.mainEntity) {
          check(
            data.text.includes(faq.name.replace(/\s+/g, " ")) &&
              data.text.includes(faq.acceptedAnswer.text.replace(/\s+/g, " ")),
            `${route}: FAQ parity ${faq.name}`,
          );
        }
      if (schema["@type"] === "WebApplication") {
        const tool = operational.find((t) => route === `/tools/${t.slug}`);
        check(
          tool?.name === schema.name &&
            tool?.seo.description === schema.description &&
            schema.url === `${origin}${route}`,
          `${route}: application schema`,
        );
      }
    }
    for (const href of data.links) {
      const url = new URL(href, `${origin}${route}`);
      if (url.origin === origin) links.add(url.pathname);
    }
  }
  for (const path of links) {
    try {
      await readFile(
        `${root}${path === "/" ? "/index.html" : /\.[^/]+$/.test(path) ? path : `${path}.html`}`,
      );
    } catch {
      check(false, `Missing internal destination: ${path}`);
    }
  }
  report.links = links.size;
  if (stage === "final" || stage === "release") {
    const baselineText = await readFile("qa/phase58/baseline-seo.json", "utf8");
    const baselineOrigin = JSON.parse(baselineText).origin;
    // Release changes only the environment origin, never the public route paths.
    const baseline = JSON.parse(
      baselineText.replaceAll(baselineOrigin, origin),
    );
    if (stage === "release")
      check(origin === "https://spiffytool.com", "Production origin");
    assert.deepEqual(report.htmlRoutes, baseline.htmlRoutes);
    if (stage === "release") {
      // Existing publication policy includes approved legal pages only in release mode.
      const legal = [
        "/privacy-policy",
        "/terms-and-conditions",
        "/disclaimer",
      ].map((path) => `${origin}${path}`);
      assert.deepEqual(
        [...report.sitemapUrls].sort(),
        [...baseline.sitemapUrls, ...legal].sort(),
      );
      for (const url of legal) {
        const html = await readFile(
          `${root}${new URL(url).pathname}.html`,
          "utf8",
        );
        check(
          !/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html),
          `${url}: release legal noindex`,
        );
      }
    } else assert.deepEqual(report.sitemapUrls, baseline.sitemapUrls);
    assert.equal(report.robots, baseline.robots);
    for (const route of routes) {
      for (const key of [
        "title",
        "descriptions",
        "canonicals",
        "robots",
        "h1",
        "links",
      ])
        check(
          JSON.stringify(report.routes[route][key]) ===
            JSON.stringify(baseline.routes[route][key]),
          `${route}: changed ${key}`,
        );
      if (!["/tools/json-formatter", "/tools/case-converter"].includes(route))
        check(
          report.routes[route].text === baseline.routes[route].text,
          `${route}: unexpected content change`,
        );
    }
  }
  await mkdir("qa/phase58", { recursive: true });
  await writeFile(
    `qa/phase58/${stage}-seo.json`,
    JSON.stringify(report, null, 2),
  );
  console.log(
    JSON.stringify(
      {
        stage,
        origin,
        routes: routes.length,
        links: report.links,
        failures: report.failures,
      },
      null,
      2,
    ),
  );
  assert.equal(report.failures.length, 0);
} finally {
  await browser.close();
}
