import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
const browser = await chromium.launch(
  process.env.QA_BROWSER_EXECUTABLE
    ? { executablePath: process.env.QA_BROWSER_EXECUTABLE }
    : { channel: process.env.QA_BROWSER ?? "chrome" },
);
try {
  for (const width of [1440, 375]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      colorScheme: width === 375 ? "dark" : "light",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(
      (process.env.QA_BASE_URL ?? "http://127.0.0.1:3000") +
        "/tools/robots-txt-generator",
      { waitUntil: "networkidle" },
    );
    const workspace = page.locator(".robots");
    const button = (name) =>
      workspace.getByRole("button", { name, exact: true });
    const preview = workspace.locator("pre");
    assert.equal(await preview.textContent(), "User-agent: *\nDisallow:\n");
    await button("Blogger").click();
    await workspace.getByRole("button", { name: /Block all crawling/ }).click();
    assert(await button("Copy").isEnabled());
    assert.equal(
      await preview.textContent(),
      "User-agent: *\nDisallow: /\nDisallow: /search\n",
    );
    await button("+ Add Crawler Group").click();
    assert(!(await preview.textContent()).includes("Googlebot"));
    await button("Remove group").click();
    await workspace.getByRole("button", { name: /Allow crawling/ }).click();
    assert((await preview.textContent()).includes("Allow: /"));
    await button("WordPress").click();
    await page.waitForFunction(() =>
      document.querySelector(".robots pre").textContent.includes("/wp-admin/"),
    );
    const map = workspace.getByLabel("Sitemap URL 1");
    await map.fill("broken");
    assert(await button("Copy").isDisabled());
    await map.fill("");
    await workspace
      .getByPlaceholder("https://example.com", { exact: true })
      .fill("https://example.org");
    await button("Use suggested sitemap").click();
    await button("Use suggested sitemap").click();
    assert.equal(await workspace.getByLabel(/^Sitemap URL/).count(), 1);
    await button("+ Add Crawler Group").click();
    const path = workspace.getByPlaceholder("/admin/").last();
    await path.fill("bad");
    assert.equal(await path.getAttribute("aria-invalid"), "true");
    await path.fill("/images/");
    assert.equal(await path.getAttribute("aria-invalid"), "false");
    const audit = await new AxeBuilder({ page })
      .include(".robots")
      .withRules(["color-contrast"])
      .analyze();
    assert.deepEqual(
      audit.violations.flatMap((v) =>
        v.nodes.map((n) => [n.target, n.failureSummary]),
      ),
      [],
    );
    const output = await preview.textContent();
    assert(output.includes("Googlebot\nDisallow: /images/"));
    assert(output.includes("Sitemap: https://example.org/sitemap.xml"));
    const pending = page.waitForEvent("download");
    await button("Download robots.txt").click();
    const download = await pending;
    assert.equal(download.suggestedFilename(), "robots.txt");
    assert.equal(await readFile(await download.path(), "utf8"), output);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "Page overflow",
    );
    assert.deepEqual(errors, []);
    console.log(
      width,
      await page.title(),
      await page.locator("link[rel=canonical]").getAttribute("href"),
    );
    await context.close();
  }
} finally {
  await browser.close();
}
