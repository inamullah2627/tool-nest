import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { unzipSync } from "fflate";
import { readFile } from "node:fs/promises";

const baseUrl = process.env.QA_BASE_URL ?? "http://localhost:3000";
const browser = await chromium.launch();

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function waitForCompression(page) {
  await page.getByRole("button", { name: /Compressing/ }).waitFor();
  await page
    .getByRole("button", { name: /Compressing/ })
    .waitFor({ state: "detached" });
}

async function assertAxe(page, state) {
  const result = await new AxeBuilder({ page }).analyze();
  const severe = result.violations.filter((item) =>
    ["serious", "critical"].includes(item.impact ?? ""),
  );
  assert(
    severe.length === 0,
    `${state} Axe violations: ${severe.map((item) => `${item.id}: ${item.nodes.map((node) => node.html).join(" | ")}`).join(", ")}`,
  );
}

try {
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
    ["tablet", 768, 1024],
    ["mobile", 390, 844],
  ]) {
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    await page.goto(`${baseUrl}/tools/image-compressor`, {
      waitUntil: "networkidle",
    });
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    assert(overflow <= 1, `${name}: ${overflow}px horizontal overflow`);
    await context.close();
  }

  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  await page.goto(`${baseUrl}/tools/image-compressor`, {
    waitUntil: "networkidle",
  });
  await assertAxe(page, "initial");

  const bytes = await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1920;
    canvas.height = 1080;
    const context = canvas.getContext("2d");
    const gradient = context.createLinearGradient(0, 0, 1920, 1080);
    gradient.addColorStop(0, "#e63946");
    gradient.addColorStop(0.5, "#457b9d");
    gradient.addColorStop(1, "#1d3557");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 1920, 1080);
    context.fillStyle = "white";
    context.font = "bold 110px sans-serif";
    context.fillText("ToolNest QA", 160, 300);
    for (let index = 0; index < 300; index += 1) {
      context.fillStyle = `hsla(${index},80%,60%,.35)`;
      context.fillRect((index * 83) % 1920, (index * 47) % 1080, 80, 50);
    }
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.94),
    );
    return [...new Uint8Array(await blob.arrayBuffer())];
  });
  const fixture = Buffer.from(bytes);
  const input = page.locator('input[type="file"]');
  await input.setInputFiles({
    name: "qa-photo.jpg",
    mimeType: "image/jpeg",
    buffer: fixture,
  });
  await page.locator('img[alt="Original qa-photo.jpg"]').waitFor();
  await page
    .getByRole("button", { name: "Compress Image", exact: true })
    .click();
  await waitForCompression(page);
  await page.getByText("Actual result", { exact: true }).waitFor();

  const firstDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download Image/ }).click();
  const downloaded = await firstDownload;
  const downloadedBytes = await readFile(await downloaded.path());
  const decoded = await page.evaluate(
    async (data) => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(data)]));
      const result = { width: bitmap.width, height: bitmap.height };
      bitmap.close();
      return result;
    },
    [...downloadedBytes],
  );
  assert(
    decoded.width === 1920 && decoded.height === 1080,
    "Default output dimensions are incorrect",
  );

  await page.getByLabel("Quality").fill("60");
  await page
    .getByText(/Settings changed/)
    .first()
    .waitFor();
  assert(
    await page.getByRole("button", { name: /Download Image/ }).isDisabled(),
    "Stale result remained downloadable",
  );
  await page
    .getByRole("button", { name: "Compress Image", exact: true })
    .click();
  await waitForCompression(page);

  await page.getByRole("button", { name: "Advanced Settings" }).click();
  await page.getByLabel("Resize images").check();
  await page.getByLabel("Maximum Width (px)").fill("800");
  await page.getByLabel("Maximum Height (px)").fill("600");
  await page
    .getByRole("button", { name: "Compress Image", exact: true })
    .click();
  await waitForCompression(page);
  await page.getByText("800×450", { exact: true }).waitFor();

  const more = Array.from({ length: 19 }, (_, index) => ({
    name: `batch-${index + 2}.jpg`,
    mimeType: "image/jpeg",
    buffer: fixture,
  }));
  await input.setInputFiles(more);
  await page.getByText("20 of 20", { exact: true }).waitFor();
  await page.getByRole("button", { name: /Compress 20 Images/ }).click();
  await waitForCompression(page);
  await page.getByText(/All images are compressed/).waitFor();

  const zipDownload = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download All as ZIP/ }).click();
  const zip = await zipDownload;
  const entries = unzipSync(await readFile(await zip.path()));
  assert(Object.keys(entries).length === 20, "ZIP does not contain 20 entries");

  await page.getByRole("button", { name: "Before / After Slider" }).click();
  await page.getByLabel("Compare").press("ArrowRight");
  await page.getByRole("button", { name: "Zoom in" }).click();
  const fullscreenTrigger = page.getByRole("button", {
    name: "Fullscreen preview",
  });
  await fullscreenTrigger.click();
  const dialog = page.getByRole("dialog", { name: "Image comparison preview" });
  await dialog.waitFor();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "detached" });
  assert(
    await fullscreenTrigger.evaluate((node) => document.activeElement === node),
    "Fullscreen did not restore focus",
  );

  await assertAxe(page, "completed");
  await page.getByRole("button", { name: "Toggle dark mode" }).click();
  await page.waitForFunction(() =>
    document.documentElement.classList.contains("dark"),
  );
  await assertAxe(page, "dark completed");

  const expectedTitle =
    "Free Image Compressor – Compress JPG, PNG & WebP — ToolNest";
  assert(
    (await page.title()) === expectedTitle,
    `Unexpected title: ${await page.title()}`,
  );
  assert((await page.locator("h1").count()) === 1, "Expected exactly one H1");
  const faqSchema = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((nodes) =>
      nodes
        .map((node) => JSON.parse(node.textContent ?? "{}"))
        .find((item) => item["@type"] === "FAQPage"),
    );
  const visibleFaqs = await page.locator(".faq .qi").evaluateAll((items) =>
    items.map((item) => ({
      question: item.querySelector("button")?.textContent?.trim(),
      answer: item.querySelector(".qa")?.textContent?.trim(),
    })),
  );
  const schemaFaqs = faqSchema.mainEntity.map((item) => ({
    question: item.name,
    answer: item.acceptedAnswer.text,
  }));
  assert(
    JSON.stringify(visibleFaqs) === JSON.stringify(schemaFaqs),
    "FAQ schema parity failed",
  );
  assert(
    consoleErrors.length === 0,
    `Console errors: ${consoleErrors.join(" | ")}`,
  );
  await context.close();
  console.log(
    "Image Compressor QA passed: responsive layout, default and resized output, stale protection, 20-image batch, ZIP extraction, comparison controls, fullscreen focus, Axe, dark mode and metadata.",
  );
} finally {
  await browser.close();
}
