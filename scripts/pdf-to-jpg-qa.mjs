import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";
import { PDFDocument, rgb, degrees } from "pdf-lib";
import { unzipSync } from "fflate";
const browser = await chromium.launch({
  channel: process.env.QA_BROWSER_CHANNEL,
  executablePath: process.env.QA_BROWSER_EXECUTABLE,
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (r.method() === "POST") errors.push("Unexpected POST");
  });
  await page.goto(
    new URL(
      "/tools/pdf-to-jpg",
      process.env.QA_BASE_URL || "http://127.0.0.1:3199",
    ).href,
  );
  assert.match(await page.title(), /^PDF to JPG .*SpiffyTool$/);
  const pdf = await PDFDocument.create();
  for (let i = 0; i < 13; i++) {
    const p = pdf.addPage([144, 72]);
    p.drawRectangle({
      x: 5,
      y: 5,
      width: 120,
      height: 60,
      color: rgb(1, 0, 0),
    });
    if (i === 12) p.setRotation(degrees(90));
  }
  const file = {
    name: "slides.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from(await pdf.save()),
  };
  const input = page.locator("input[type=file]");
  const button = (name) => page.getByRole("button", { name, exact: true });
  await input.setInputFiles({ ...file, buffer: Buffer.from("bad") });
  await page.getByText(/Unable to read this PDF/).waitFor();
  await input.setInputFiles(file);
  await page.locator(".pj-tile canvas").first().waitFor();
  await button("Deselect all").click();
  assert(await button("Convert selected pages").isDisabled());
  await page.getByLabel("Page 2", { exact: true }).check();
  await button("Next").click();
  await page.getByLabel("Page 13", { exact: true }).check();
  await button("300 DPI").click();
  await page.getByRole("slider").press("ArrowLeft");
  await button("Convert selected pages").click();
  await button("Download all as ZIP").waitFor();
  for (const width of [360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow " + width,
    );
  }
  const sizes = await page.locator(".pj-tile img").evaluateAll(async (nodes) =>
    Promise.all(
      nodes.map(async (img) => {
        await img.decode();
        return [img.naturalWidth, img.naturalHeight];
      }),
    ),
  );
  assert.deepEqual(sizes, [
    [600, 300],
    [300, 600],
  ]);
  async function download(el) {
    const event = page.waitForEvent("download");
    await el.click();
    const d = await event;
    return readFile(await d.path());
  }
  const jpg = await download(
    page.getByText("Download JPG", { exact: true }).first(),
  );
  assert.equal(jpg.readUInt16BE(0), 0xffd8);
  const zip = unzipSync(await download(button("Download all as ZIP")));
  assert.deepEqual(Object.keys(zip), [
    "slides-page-002.jpg",
    "slides-page-013.jpg",
  ]);
  assert.deepEqual(Buffer.from(zip["slides-page-002.jpg"]), jpg);
  await button("Change settings and convert again").click();
  await button("Select all").click();
  await button("72 DPI").click();
  await button("Convert selected pages").click();
  await button("Convert another PDF").click();
  await page.getByText("Browse PDF", { exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log("PDF to JPG QA passed");
} finally {
  await browser.close();
}
