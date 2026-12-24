import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PNG } from "pngjs";
const base = "http://127.0.0.1:3199",
  path = "/tools/image-cropper";
const browser = await chromium.launch({ channel: process.env.QA_CHANNEL });
try {
  const errors = [];
  for (const [width, colorScheme, format] of [
    [1440, "light", "jpeg"],
    [768, "dark", "webp"],
    [390, "light", "png"],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height: 900 },
      colorScheme,
    });
    p.setDefaultTimeout(30000);
    await p.route("**/*", (r) =>
      r.request().url().startsWith(base) ? r.continue() : r.abort(),
    );
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    assert.equal(
      (await p.goto(base + path, { waitUntil: "networkidle" })).status(),
      200,
    );
    assert.equal(
      await p.title(),
      "Image Cropper – Crop Images Online Free | SpiffyTool",
    );
    assert.equal(
      await p.locator("link[rel=canonical]").getAttribute("href"),
      "https://spiffytool.com" + path,
    );
    for (const sel of [
      'meta[property="og:title"]',
      'meta[name="twitter:card"]',
      'meta[name="description"]',
    ])
      assert(await p.locator(sel).getAttribute("content"));
    assert(!/noindex|ToolNest/i.test(await p.locator("head").innerHTML()));
    const schemas = await p
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((n) => JSON.parse(n.textContent)));
    for (const t of ["BreadcrumbList", "WebApplication", "FAQPage"])
      assert.equal(schemas.filter((s) => s["@type"] === t).length, 1, t);
    assert.equal(
      schemas.find((s) => s["@type"] === "BreadcrumbList").itemListElement[2]
        .name,
      "Image Tools",
    );
    for (const [selector, count] of [
      [".image-privacy", 1],
      [".steps.s4 .st", 4],
      [".fcg.f3 article.tc", 6],
      [".case-table tbody tr", 5],
      [".edu h3", 7],
      [".related-heading + .fcg .tc", 4],
      [".tool-cta", 1],
    ]) {
      assert.equal(await p.locator(selector).count(), count, selector);
    }
    const input = p.locator(".cropper input[type=file]");
    const bytes = await p.evaluate((f) => {
      const c = document.createElement("canvas");
      c.width = 400;
      c.height = 300;
      c.getContext("2d").fillRect(0, 0, 400, 300);
      return c.toDataURL("image/" + f).split(",")[1];
    }, format);
    await input.setInputFiles({
      name: "photo." + format,
      mimeType: "image/" + format,
      buffer: Buffer.from(bytes, "base64"),
    });
    const box = p.locator(".crop-box"),
      button = (name) => p.getByRole("button", { name, exact: true }).click();
    await box.waitFor();
    await box.press("ArrowRight");
    await box.press("Shift+ArrowRight");
    assert.equal(
      await p.getByLabel("Width (px)", { exact: true }).inputValue(),
      "321",
    );
    await box.scrollIntoViewIfNeeded();
    const rect = await box.boundingBox();
    await p.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
    await p.mouse.down();
    await p.mouse.move(rect.x + rect.width / 2 + 10, rect.y + rect.height / 2);
    await p.mouse.up();
    assert((await box.boundingBox()).x > rect.x);
    const mode = p.locator(".cropper select");
    await mode.selectOption("1:1");
    assert.equal(
      await p.getByLabel("Width (px)", { exact: true }).inputValue(),
      "300",
    );
    await mode.selectOption("16:9");
    assert.equal(
      await p.getByLabel("Height (px)", { exact: true }).inputValue(),
      "225",
    );
    await button("Zoom in");
    await button("Zoom out");
    await button("Rotate right");
    await button("Reset crop");
    assert.equal(await mode.inputValue(), "Free");
    await p.getByLabel("Width (px)", { exact: true }).fill("401");
    assert(
      await p
        .getByRole("button", { name: "Crop image", exact: true })
        .isDisabled(),
    );
    await button("Reset crop");
    await input.setInputFiles({
      name: "bad.png",
      mimeType: "image/png",
      buffer: Buffer.from("broken"),
    });
    await p.locator(".cropper [role=alert]").waitFor();
    await p.locator(".cropper select").selectOption("Circle");
    await p.getByLabel("Width (px)", { exact: true }).fill("120");
    await button("Crop image");
    const [download] = await Promise.all([
      p.waitForEvent("download"),
      p.getByText("Download cropped image", { exact: true }).click(),
    ]);
    const png = PNG.sync.read(await readFile(await download.path()));
    assert.deepEqual(
      [png.width, png.height, png.data[3], png.data[(60 * 120 + 60) * 4 + 3]],
      [120, 120, 0, 255],
    );
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow " + width,
    );
    console.log(width, colorScheme, format, "passed");
    await p.close();
  }
  const page = await browser.newPage();
  for (const route of [
    "/tools",
    "/tools/category/image",
    ...["image cropper", "photo cropper", "crop image"].map(
      (q) => "/search?q=" + encodeURIComponent(q),
    ),
  ]) {
    await page.goto(base + route, { waitUntil: "networkidle" });
    assert(await page.locator('a[href="' + path + '"]').count(), route);
  }
  assert(
    (await (await fetch(base + "/sitemap.xml")).text()).includes(
      "https://spiffytool.com" + path,
    ),
  );
  assert.match(await (await fetch(base + "/robots.txt")).text(), /Allow: \//);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
