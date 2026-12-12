import { chromium } from "playwright";
import assert from "node:assert/strict";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { PNG } from "pngjs";

const baseUrl = process.env.QA_BASE_URL ?? "http://127.0.0.1:3102";
await mkdir("qa/open-graph-generator", { recursive: true });
const browser = await chromium.launch();

try {
  for (const [name, width, height, timezoneId] of [
    ["desktop", 1440, 1000, "UTC"],
    ["tablet", 768, 1024, "America/Los_Angeles"],
    ["mobile", 390, 844, "Asia/Karachi"],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      timezoneId,
    });
    const page = await context.newPage();
    const pageErrors = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    const response = await page.goto(`${baseUrl}/tools/open-graph-generator`, {
      waitUntil: "networkidle",
    });
    const publishedTime = "2026-12-01T10:00:00.000Z";
    assert.match(
      await response.text(),
      /article:published_time&quot; content=&quot;2026-12-01T10:00:00\.000Z/,
      `${name}: static article metadata timestamp`,
    );
    const articleExample = page
      .locator("pre code")
      .filter({ hasText: 'property="article:published_time"' });
    assert.ok(
      (await articleExample.textContent()).includes(
        `property="article:published_time" content="${publishedTime}"`,
      ),
      `${name}: article example changed in ${timezoneId}`,
    );
    await page.getByRole("button", { name: "Generate Meta Tags" }).click();
    if (await page.getByLabel("Generated metadata code").inputValue())
      throw new Error(`${name}: invalid required fields generated output`);
    await page.getByText(/Generation blocked/).waitFor();
    if (
      (await page.getByLabel("Page Title").getAttribute("aria-invalid")) !==
      "true"
    )
      throw new Error(`${name}: title validation was not exposed`);
    if (!(await page.getByLabel("Page Title").getAttribute("aria-describedby")))
      throw new Error(`${name}: title error was not described`);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    if (overflow > 1)
      throw new Error(`${name}: ${overflow}px horizontal overflow`);
    await page.getByRole("button", { name: "Load Sample" }).click();
    const code = await page.getByLabel("Generated metadata code").inputValue();
    if (
      !code.includes('property="og:title"') ||
      !code.includes('name="twitter:card"')
    )
      throw new Error(`${name}: generated output missing required groups`);
    assert.deepEqual(pageErrors, [], `${name}: unexpected browser page error`);
    await page.screenshot({
      path: `qa/open-graph-generator/${name}.png`,
      fullPage: true,
    });
    await context.close();
  }

  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  await page.goto(`${baseUrl}/tools/open-graph-generator`, {
    waitUntil: "networkidle",
  });
  await page.getByRole("button", { name: "Load Sample" }).click();
  const userRequests = [];
  page.on("request", (request) => {
    if (request.url().includes("images.example.invalid"))
      userRequests.push(request.url());
  });
  await page
    .getByLabel("Image URL")
    .fill("https://images.example.invalid/social.jpg");
  await page.waitForTimeout(100);
  if (userRequests.length)
    throw new Error("Remote image URL unexpectedly produced a request");
  await page.getByRole("button", { name: "Generate Meta Tags" }).click();
  await page.getByLabel("Page Title").fill('Café & "Guide"');
  if (await page.getByLabel("Generated metadata code").inputValue())
    throw new Error("Output was not cleared after input changed");
  await page
    .getByText("Generated output cleared because the metadata changed.")
    .waitFor();
  await page.getByLabel("Content Type").selectOption("article");
  await page.getByRole("button", { name: "Advanced Settings" }).click();
  await page.getByLabel("Article Author").fill("Ayesha Khan");
  await page.getByLabel("Article Tags").fill("SEO, Social");
  await page.getByRole("button", { name: "Generate Meta Tags" }).click();
  const articleCode = await page
    .getByLabel("Generated metadata code")
    .inputValue();
  if (
    !articleCode.includes("article:author") ||
    (articleCode.match(/article:tag/g) ?? []).length !== 2
  )
    throw new Error("Article conditional output failed");
  await page.getByRole("tab", { name: /Twitter Cards/ }).click();
  if (
    !(await page.getByLabel("Generated metadata code").inputValue()).includes(
      "summary_large_image",
    )
  )
    throw new Error("Twitter output tab failed");
  await page.getByRole("tab", { name: "X (Twitter)" }).click();
  await page.keyboard.press("ArrowRight");
  if (
    (await page
      .getByRole("tab", { name: "WhatsApp" })
      .getAttribute("aria-selected")) !== "true"
  )
    throw new Error("Preview tab arrow navigation failed");
  await page.getByRole("tab", { name: "WhatsApp" }).click();
  await page.getByRole("tab", { name: "LinkedIn" }).click();
  await page.getByRole("tab", { name: "Facebook" }).click();
  const image = new PNG({ width: 1440, height: 900 });
  image.data.fill(255);
  await page.locator('input[type="file"]').setInputFiles({
    name: "dimensions.png",
    mimeType: "image/png",
    buffer: PNG.sync.write(image),
  });
  await page.getByText(/dimensions\.png/).waitFor();
  await page.getByRole("button", { name: "Use dimensions" }).click();
  if ((await page.getByLabel("Image Width").inputValue()) !== "1440")
    throw new Error("Local image dimensions were not applied");
  await page.getByRole("button", { name: "Fullscreen code preview" }).click();
  if ((await page.locator(".og-fullscreen").getAttribute("role")) !== "dialog")
    throw new Error("Fullscreen output is not exposed as a dialog");
  await page.keyboard.press("Escape");
  const fullscreenButton = page.getByRole("button", {
    name: "Fullscreen code preview",
  });
  await fullscreenButton.waitFor();
  if (
    !(await fullscreenButton.evaluate(
      (node) => node === document.activeElement,
    ))
  )
    throw new Error("Fullscreen focus was not restored");
  const axe = await new AxeBuilder({ page }).analyze();
  if (axe.violations.length)
    throw new Error(
      `Accessibility violations: ${axe.violations
        .map(
          (item) =>
            `${item.id} [${item.nodes
              .map((node) => node.target.join(" "))
              .join("; ")}]`,
        )
        .join(", ")}`,
    );
  await page.evaluate(() =>
    document.documentElement.setAttribute("data-theme", "dark"),
  );
  await page.screenshot({
    path: "qa/open-graph-generator/desktop-dark.png",
    fullPage: true,
  });
  const sitemap = await (
    await page.request.get(`${baseUrl}/sitemap.xml`)
  ).text();
  if (!sitemap.includes("/tools/open-graph-generator"))
    throw new Error("Tool missing from sitemap");

  await page.reload({ waitUntil: "networkidle" });
  await page.evaluate(() => {
    const NativeImage = window.Image;
    window.__ogDecodes = [];
    window.__ogRevoked = [];
    window.__ogNativeImage = NativeImage;
    URL.revokeObjectURL = new Proxy(URL.revokeObjectURL, {
      apply(target, thisArg, args) {
        window.__ogRevoked.push(args[0]);
        return Reflect.apply(target, thisArg, args);
      },
    });
    window.Image = class {
      naturalWidth = 0;
      naturalHeight = 0;
      onload = null;
      onerror = null;
      set src(value) {
        this.url = value;
        window.__ogDecodes.push(this);
      }
    };
  });
  const raceInput = page.locator('input[type="file"]');
  await raceInput.setInputFiles(
    resolve("public/blog/how-to-format-json-in-vscode.png"),
  );
  await page.waitForFunction(() => window.__ogDecodes.length === 1);
  await raceInput.setInputFiles(
    resolve("public/blog/how-many-pages-is-1000-words.png"),
  );
  await page.waitForFunction(() => window.__ogDecodes.length === 2);
  await page.evaluate(() => {
    const second = window.__ogDecodes[1];
    second.naturalWidth = 1200;
    second.naturalHeight = 630;
    second.onload();
    const first = window.__ogDecodes[0];
    first.naturalWidth = 10;
    first.naturalHeight = 10;
    first.onload();
  });
  await page.getByText(/how-many-pages-is-1000-words\.png/).waitFor();
  if (await page.getByText(/how-to-format-json-in-vscode\.png/).count())
    throw new Error("Stale image decode replaced the latest image");
  await raceInput.setInputFiles(
    resolve("public/blog/how-to-remove-duplicate-lines.png"),
  );
  await page.waitForFunction(() => window.__ogDecodes.length === 3);
  await page.getByRole("button", { name: "Reset" }).click();
  await page.evaluate(() => {
    const pending = window.__ogDecodes[2];
    pending.naturalWidth = 900;
    pending.naturalHeight = 500;
    pending.onload();
  });
  if (await page.locator(".og-local").count())
    throw new Error("Reset did not invalidate a pending image decode");
  const revokedCount = await page.evaluate(() => window.__ogRevoked.length);
  if (revokedCount < 3)
    throw new Error("Superseded image Blob URLs were not revoked");
  await context.close();
  console.log(
    "Open Graph Generator QA passed: required validation, responsive layout, stale output, remote-request isolation, conditional metadata, keyboard tabs, local image dimensions and race ownership, Blob cleanup, fullscreen focus, accessibility, dark mode and sitemap.",
  );
} finally {
  await browser.close();
}
