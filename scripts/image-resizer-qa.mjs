import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { unzipSync } from "fflate";
const base = "http://127.0.0.1:3199",
  path = "/tools/image-resizer";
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
      "Image Resizer – Resize Images Online Free | SpiffyTool",
    );
    assert.equal(
      await p.locator("link[rel=canonical]").getAttribute("href"),
      "https://spiffytool.com" + path,
    );
    for (const sel of [
      'meta[property="og:title"]',
      'meta[property="og:description"]',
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
    const input = p.locator(".resizer input[type=file]");
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    const bytes = await p.evaluate((f) => {
      const c = document.createElement("canvas");
      c.width = 400;
      c.height = 300;
      c.getContext("2d").fillRect(0, 0, 400, 300);
      return c.toDataURL("image/" + f).split(",")[1];
    }, format);
    const file = {
      name: "photo." + format,
      mimeType: "image/" + format,
      buffer: Buffer.from(bytes, "base64"),
    };
    assert(
      await p.evaluate(
        (theme) => document.documentElement.classList.contains(theme),
        colorScheme,
      ),
    );
    await p.locator(".image-drop-zone").evaluate(
      (zone, { bytes, format }) => {
        const transfer = new DataTransfer();
        transfer.items.add(
          new File(
            [Uint8Array.from(atob(bytes), (c) => c.charCodeAt(0))],
            "drop." + format,
            { type: "image/" + format },
          ),
        );
        zone.dispatchEvent(
          new DragEvent("drop", {
            bubbles: true,
            cancelable: true,
            dataTransfer: transfer,
          }),
        );
      },
      { bytes, format },
    );
    await p.getByText("Images (1)").waitFor();
    await click("1080 × 1080");
    await click("Apply resize");
    await p.getByText("1 of 1 resized.").waitFor();
    assert.equal(
      await p
        .locator(".resizer figure img")
        .last()
        .evaluate(async (e) => {
          await e.decode();
          return e.naturalWidth;
        }),
      1080,
    );
    await click("Resize another set");
    await input.focus();
    assert(await input.evaluate((el) => el === document.activeElement));
    await input.setInputFiles([
      { ...file, name: "bad.gif" },
      file,
      { ...file, name: format === "jpeg" ? "second.jpg" : "second." + format },
    ]);
    await p.getByText("Images (2)").waitFor();
    await p.locator(".resizer [role=alert]").waitFor();
    const w = p.getByLabel("Width (px)", { exact: true });
    await w.fill("0");
    assert(await p.getByRole("button", { name: "Apply resize" }).isDisabled());
    await w.fill("240");
    assert.equal(
      await p.getByLabel("Height (px)", { exact: true }).inputValue(),
      "180",
    );
    await p.getByLabel("Lock aspect ratio").press("Space");
    await p.getByLabel("Height (px)", { exact: true }).fill("90");
    await click("1920 × 1080");
    assert.equal(await w.inputValue(), "1920");
    await click("Percentage");
    await click("50%");
    await click("Apply resize");
    await p.getByText("2 of 2 resized.").waitFor();
    const after = p.locator(".resizer figure img").last();
    await after.evaluate((e) => e.decode());
    assert.deepEqual(
      await after.evaluate((e) => [e.naturalWidth, e.naturalHeight]),
      [200, 150],
    );
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      String(width),
    );
    const save = async (name) => {
      const result = p.waitForEvent("download");
      await click(name);
      return readFile(await (await result).path());
    };
    const data = await save("Download " + file.name);
    assert.equal(
      await p.evaluate(async (bytes) => {
        const blob = new Blob([new Uint8Array(bytes)]);
        const img = await createImageBitmap(blob);
        return img.width;
      }, Array.from(data)),
      200,
    );
    assert.equal(
      Object.keys(unzipSync(await save("Download all (ZIP)"))).length,
      2,
    );
    await click("Remove " + file.name);
    await p.getByText("Images (1)").waitFor();
    await click("Reset settings");
    await p.evaluate(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await click("Apply resize");
    await p.getByText(/Free memory or try/).waitFor();
    await click("Clear all");
    await p.locator(".resizer .image-drop-zone:not(.is-compact)").waitFor();
    await p.close();
  }
  const page = await browser.newPage();
  await page.route("**/*", (r) =>
    r.request().url().startsWith(base) ? r.continue() : r.abort(),
  );
  for (const url of ["/tools/category/image", "/tools"]) {
    await page.goto(base + url, { waitUntil: "networkidle" });
    const link = page
      .locator('main a[href="/tools/image-resizer"]:visible')
      .first();
    await link.waitFor({ timeout: 5000 });
    if (url === "/tools")
      for (const query of ["image resizer", "resize image", "photo resizer"]) {
        await page
          .getByPlaceholder("Search tools by name, category or keyword...")
          .fill(query);
        await link.waitFor({ timeout: 5000 });
      }
  }
  assert(
    (await (await page.request.get(base + "/sitemap.xml")).text()).includes(
      "https://spiffytool.com" + path,
    ),
  );
  assert.match(
    await (await page.request.get(base + "/robots.txt")).text(),
    /Allow: \//,
  );
  assert.deepEqual(errors, []);
  console.log("Image Resizer QA passed");
} finally {
  await browser.close();
}
