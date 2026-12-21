import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { PDFDocument } from "pdf-lib";
const browser = await chromium.launch({
  channel: process.env.QA_BROWSER_CHANNEL,
  executablePath: process.env.QA_BROWSER_EXECUTABLE,
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(12000);
  await page.goto(
    new URL(
      "/tools/jpg-to-pdf",
      process.env.QA_BASE_URL || "http://127.0.0.1:3199",
    ).href,
  );
  assert.equal(
    await page.title(),
    "JPG to PDF \u2013 Convert JPG to PDF Online Free | SpiffyTool",
  );

  const main = page.locator("main");
  const copy = (await main.innerText()).toLowerCase().replace(/\s+/g, " ");
  for (const phrase of [
    "jpg to pdf",
    "jpg to pdf converter",
    "convert jpg to pdf",
    "convert jpg to pdf free",
    "jpg to pdf free",
    "jpg to pdf online",
    "image to pdf",
    "image to pdf converter",
    "jpg to pdf merge",
    "combine images into pdf",
    "how to convert jpg to pdf",
    "jpeg to pdf",
  ])
    assert(copy.includes(phrase), "Missing visible keyword: " + phrase);
  for (const title of [
    "How to Convert JPG to PDF",
    "Why Use This JPG to PDF Converter",
    "What the Image Fit Options Mean",
    "Understanding JPG to PDF Conversion",
    "Related PDF Tools",
    "JPG to PDF FAQs",
    "Explore More PDF Tools",
  ]) {
    assert.equal(
      await main.getByRole("heading", { name: title, exact: true }).count(),
      1,
      title,
    );
  }
  const questions = await main.locator(".pdf-faq summary").allTextContents();
  const schema = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((nodes) =>
      nodes
        .map((n) => JSON.parse(n.textContent))
        .find((obj) => obj["@type"] === "FAQPage"),
    );
  assert.equal(questions.length, 7);
  assert.deepEqual(
    schema.mainEntity.map((item) => item.name),
    questions,
  );
  assert.equal(
    await main.locator('.tg a.use[href="/tools/pdf-merger"]').count(),
    1,
  );
  const input = page.locator("input[type=file]");
  async function photo(name, w) {
    const data = await page.evaluate((width) => {
      const c = document.createElement("canvas");
      c.width = width;
      c.height = 80;
      return c.toDataURL("image/jpeg").split(",")[1];
    }, w);
    return {
      name,
      mimeType: "image/jpeg",
      buffer: Buffer.from(data, "base64"),
    };
  }
  const first = await photo("one.jpg", 160);
  await input.setInputFiles([
    first,
    await photo("two.jpeg", 240),
    { ...first, name: "bad.jpg", buffer: Buffer.from("invalid") },
  ]);
  await page.getByText(/bad.jpg/).waitFor();

  await page.evaluate(() => document.fonts.ready);
  for (const width of [360, 390, 768, 1024, 1299]) {
    await page.setViewportSize({ width, height: 900 });
    const bounds = await page.evaluate(() => {
      const box = (selector) =>
        document.querySelector(selector).getBoundingClientRect();
      const title = box(".jpg-related-heading h2"),
        link = box(".jpg-related-heading .btn"),
        grid = box(".jpg-related-grid");
      return {
        uploadBelow:
          box(".image-drop-zone").top >= box(".jpg-row:last-child").bottom + 12,
        numbered: box(".jpg-row .pdf-doc-index").width > 0,
        aligned:
          Math.abs(title.top + title.height / 2 - link.top - link.height / 2) <
          1,
        edges:
          Math.abs(title.left - grid.left) < 1 &&
          Math.abs(link.right - grid.right) < 1,
        above: Math.max(title.bottom, link.bottom) < grid.top,
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    assert(
      bounds.numbered && bounds.uploadBelow && bounds.above && !bounds.overflow,
      JSON.stringify({ width, bounds }),
    );
    if (width >= 390)
      assert(bounds.aligned && bounds.edges, JSON.stringify({ width, bounds }));
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await input.setInputFiles([await photo("extra.jpg", 100)]);
  await page.getByText("extra.jpg", { exact: true }).waitFor();
  await page
    .getByRole("button", { name: "Remove", exact: true })
    .last()
    .click();
  const button = (name) => page.getByRole("button", { name, exact: true });
  await button("Move page 2 up").click();
  await button("Rotate").first().click();
  await page.getByLabel("Page size").selectOption("Fit to image");
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await button("Convert to PDF").click();

  await page.getByText("Your PDF is ready", { exact: true }).waitFor();
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await page.locator(".jpg-workspace").evaluate((el) =>
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY + 45,
        behavior: "instant",
      }),
    );
    await page.mouse.move(0, 0);
    await page.waitForTimeout(300);
    const layout = await page.evaluate(() => {
      const panel = document.querySelector(
        ".jpg-workspace .pdf-panel > header",
      );
      const buttons = Array.from(
        document.querySelectorAll(".jpg-convert .btn"),
      );
      return {
        overlaps: !document.elementFromPoint(100, 25)?.closest(".tpg > header"),
        panelPosition: getComputedStyle(panel).position,
        overflow: document.documentElement.scrollWidth > innerWidth,
        actions: buttons.map((el) => {
          const { left, width, top, height } = el.getBoundingClientRect();
          return {
            left,
            width,
            top,
            height,
            align: getComputedStyle(el).justifyContent,
          };
        }),
      };
    });
    assert.equal(layout.overlaps, false);
    assert.equal(layout.panelPosition, "static");
    assert.equal(layout.overflow, false);
    assert.equal(layout.actions.length, 3);
    for (const [i, action] of layout.actions.entries()) {
      assert.equal(action.left, layout.actions[0].left);
      assert.equal(action.width, layout.actions[0].width);
      assert.equal(action.height, layout.actions[0].height);
      assert.equal(action.align, "center");
      if (i)
        assert(action.top >= layout.actions[i - 1].top + action.height + 8);
    }
  }
  const download = page.waitForEvent("download");
  await page.getByText("Download PDF", { exact: true }).click();
  const pdf = await PDFDocument.load(
    await readFile(await (await download).path()),
  );
  assert.deepEqual(
    pdf.getPages().map((p) => p.getSize()),
    [
      { width: 60, height: 180 },
      { width: 120, height: 60 },
    ],
  );
  await button("Convert another set").click();
  await page.getByText("Select Images", { exact: true }).waitFor();
  console.log("JPG to PDF QA passed");
} finally {
  await browser.close();
}
