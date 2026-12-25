import assert from "node:assert/strict";
import { chromium } from "playwright";
import { categories, liveTools } from "../src/data/tools.ts";
import { articles } from "./qa-articles.mjs";
import AxeBuilder from "@axe-core/playwright";

const base = process.env.QA_BASE_URL ?? "http://127.0.0.1:3199";
const key = "spiffytool:recent-tools";
const legacy = "toolnest:recent";
const release = process.env.TOOLNEST_ENV === "release";
const browser = await chromium.launch(
  process.env.QA_BROWSER_EXECUTABLE
    ? { executablePath: process.env.QA_BROWSER_EXECUTABLE }
    : { channel: process.env.QA_BROWSER_CHANNEL },
);

try {
  const context = await browser.newContext({ colorScheme: "light" });
  // This suite checks contact navigation and copy without using live verification.
  await context.route("https://challenges.cloudflare.com/**", (route) =>
    route.abort(),
  );
  const page = await context.newPage();
  const visit = (path) => page.goto(base + path, { waitUntil: "networkidle" });
  const saved = (storageKey = key) =>
    page.evaluate((id) => localStorage.getItem(id), storageKey);
  const history = page.getByRole("checkbox", {
    name: "Save recently used tools",
  });
  const formatJson = async () => {
    await visit("/tools/json-formatter");
    await page.getByLabel("JSON input").fill('{"private":"sample"}');
    await page
      .getByRole("button", { name: "Format JSON", exact: true })
      .click();
    await page.getByText("JSON formatted.").waitFor();
  };

  await visit("/tools");
  assert.equal(await history.isChecked(), false);
  await page.evaluate(
    (id) => localStorage.setItem(id, '["json-formatter"]'),
    legacy,
  );
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await history.isChecked(), false);
  assert.equal(await saved(legacy), null);
  await formatJson();
  assert.equal(await saved(), null);

  await visit("/tools");
  await history.check();
  assert.equal(await saved(), "[]");
  await formatJson();
  assert.deepEqual(JSON.parse(await saved()), ["json-formatter"]);
  await visit("/tools");
  assert.equal(await history.isChecked(), true);
  await page
    .getByRole("button", { name: "Recently Used", exact: true })
    .click();
  assert.equal(
    await page
      .getByRole("link", { name: /JSON Formatter/ })
      .first()
      .isVisible(),
    true,
  );
  await page.getByRole("button", { name: "Clear history" }).click();
  assert.equal(await saved(), "[]");

  await formatJson();
  await visit("/tools");
  await history.uncheck();
  assert.equal(await saved(), null);
  await formatJson();
  assert.equal(await saved(), null);
  const favorite = page.getByRole("button", {
    name: /^Add(?:ed)? to Favorites$/,
  });
  await favorite.click();
  await page.getByRole("button", { name: "Toggle dark mode" }).click();
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await favorite.getAttribute("aria-pressed"), "true");
  assert.equal(
    await page
      .locator("html")
      .evaluate((root) => root.classList.contains("dark")),
    true,
  );

  await page.evaluate((id) => localStorage.setItem(id, "{}"), key);
  await visit("/tools");
  assert.equal(await history.isChecked(), false);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(await history.isVisible(), true);
  assert.equal(
    await page
      .locator("#recent-tool-history")
      .evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
    true,
  );
  const historyAxe = await new AxeBuilder({ page })
    .include("#recent-tool-history")
    .analyze();
  assert.deepEqual(
    historyAxe.violations.map(({ id }) => id),
    [],
  );

  await visit("/contact?inquiry=privacy-concern");
  const notice = page.locator(".contact-privacy");
  assert.match(
    await notice.innerText(),
    /handle your inquiry.*passwords.*payment details.*medical information/s,
  );
  assert.equal(
    await notice
      .getByRole("link", { name: "Privacy Policy" })
      .getAttribute("href"),
    "/privacy-policy",
  );
  assert.match(await page.locator("form").innerText(), /Privacy Concern/i);
  assert.equal(
    await page
      .locator('form input[type="checkbox"], a[href^="mailto:"]')
      .count(),
    0,
  );

  for (const [path, title] of [
    ["/privacy-policy", "Privacy Policy"],
    ["/terms-and-conditions", "Terms and Conditions"],
    ["/disclaimer", "Disclaimer"],
  ]) {
    assert.equal((await visit(path)).ok(), true);
    assert.equal(await page.title(), title + " | SpiffyTool");
    assert.match(
      await page.locator('meta[name="description"]').getAttribute("content"),
      /SpiffyTool/,
    );
    assert.equal(await page.locator('meta[name="robots"][content*="noindex"]').count(), release ? 0 : 1);
    const canonical = new URL(
      await page.locator('link[rel="canonical"]').getAttribute("href"),
    );
    assert.equal(canonical.pathname, path);
    if (process.env.QA_EXPECT_CANONICAL_ORIGIN)
      assert.equal(canonical.origin, process.env.QA_EXPECT_CANONICAL_ORIGIN);
    assert.equal(await page.locator(".legal-draft-notice").count(), 0);
  }
  const sitemap = await (
    await context.request.get(base + "/sitemap.xml")
  ).text();
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1]).pathname,
  );
  assert.equal(new Set(paths).size, paths.length);
  const blogPaths = articles
    .filter((article) => article.status === "published" && article.content?.length)
    .map(({ slug }) => "/blog/" + slug);
  const expected = [
    "/", "/about", "/contact", "/tools",
    ...categories.filter((c) => c.active).map((c) => "/tools/category/" + c.id),
    ...liveTools.map((tool) => "/tools/" + tool.slug),
    ...(blogPaths.length ? ["/blog", ...blogPaths] : []),
    ...(release ? ["/privacy-policy", "/terms-and-conditions", "/disclaimer"] : []),
  ];
  assert.deepEqual([...paths].sort(), expected.sort());
  assert.deepEqual(
    paths.filter((path) => /^\/tools\/(?!category\/)/.test(path)).sort(),
    liveTools.map((tool) => "/tools/" + tool.slug).sort(),
  );
  for (const path of ["/privacy-policy", "/terms-and-conditions", "/disclaimer"]) {
    assert.equal(paths.includes(path), release);
  }

  const blocked = await browser.newContext();
  await blocked.addInitScript(() => {
    for (const method of ["getItem", "setItem", "removeItem"]) {
      Storage.prototype[method] = () => {
        throw new DOMException("Storage unavailable", "SecurityError");
      };
    }
  });
  const blockedPage = await blocked.newPage();
  await blockedPage.goto(base + "/tools", { waitUntil: "networkidle" });
  const blockedHistory = blockedPage.getByRole("checkbox", {
    name: "Save recently used tools",
  });
  await blockedHistory.click();
  assert.equal(await blockedHistory.isChecked(), false);
  await blockedPage
    .getByText("Browser storage could not be updated.", { exact: false })
    .waitFor();
  const failedRemoval = await browser.newContext();
  await failedRemoval.addInitScript(() => {
    const set = Storage.prototype.setItem;
    const remove = Storage.prototype.removeItem;
    set.call(localStorage, "spiffytool:recent-tools", '["json-formatter"]');
    Storage.prototype.removeItem = function (key) {
      if (key === "spiffytool:recent-tools") throw new DOMException("Removal blocked", "SecurityError");
      return remove.call(this, key);
    };
    Storage.prototype.setItem = function (key, value) {
      if (key === "spiffytool:recent-tools") throw new DOMException("Write blocked", "SecurityError");
      set.call(this, key, value);
    };
  });
  const removalPage = await failedRemoval.newPage();
  await removalPage.goto(base + "/tools", { waitUntil: "networkidle" });
  const removalToggle = removalPage.getByRole("checkbox", { name: "Save recently used tools" });
  assert.equal(await removalToggle.isChecked(), true);
  await removalToggle.uncheck();
  assert.equal(await removalToggle.isChecked(), false);
  await removalPage.getByText("Previously saved history may remain.", { exact: false }).waitFor();
  assert.equal(await removalPage.evaluate((key) => localStorage.getItem(key), key), '["json-formatter"]');
  await removalPage.evaluate((key) => window.dispatchEvent(new StorageEvent("storage", { key })), key);
  assert.equal(await removalToggle.isChecked(), false);
  console.log("Legal and privacy regression QA passed.");
} finally {
  await browser.close();
}
