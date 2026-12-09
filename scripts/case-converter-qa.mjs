import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

const baseUrl = process.env.QA_BASE_URL ?? "http://127.0.0.1:3100";
await mkdir("qa/case-converter", { recursive: true });
const browser = await chromium.launch();

try {
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
    ["tablet", 768, 1024],
    ["mobile", 390, 844],
  ]) {
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    await page.goto(`${baseUrl}/tools/case-converter`, {
      waitUntil: "networkidle",
    });
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    if (overflow > 1)
      throw new Error(`${name}: ${overflow}px horizontal overflow`);
    await page.getByLabel("Load Sample").click();
    await page.getByRole("radio", { name: /Title Case/ }).click();
    if (
      !(await page.getByLabel("Converted text").inputValue()).includes(
        "Welcome to Spiffytool",
      )
    )
      throw new Error(`${name}: instant conversion failed`);
    await page.screenshot({
      path: `qa/case-converter/${name}.png`,
      fullPage: true,
    });
    await context.close();
  }

  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  await page.goto(`${baseUrl}/tools/case-converter`, {
    waitUntil: "networkidle",
  });
  if (
    (await page.locator("h1").allTextContents()).join("") !==
    "Free Online Case Converter"
  )
    throw new Error("Case Converter H1 is incorrect");
  if (
    (await page.title()) !==
    "Free Online Case Converter – Uppercase & Lowercase — SpiffyTool"
  )
    throw new Error("Case Converter metadata title is incorrect");
  if (
    (await page.locator('meta[name="description"]').getAttribute("content")) !==
    "Convert text to uppercase, lowercase, title case, sentence case and more. Use 12 free case conversion modes privately in your browser."
  )
    throw new Error("Case Converter meta description is incorrect");
  if ((await page.locator('meta[name="keywords"]').count()) !== 0)
    throw new Error("Case Converter must not emit meta keywords");
  if ((await page.getByRole("radio").count()) !== 12)
    throw new Error("Expected all 12 conversion modes");
  await page.getByLabel("Original text").fill("hello world");
  for (const mode of await page.getByRole("radio").all()) {
    await mode.click();
    if (!(await page.getByLabel("Converted text").inputValue()))
      throw new Error("A conversion mode produced no result");
  }
  const input = page.getByLabel("Original text");
  await input.fill("parseHTTPResponse-value_name\nélan ÜBER");
  await page.getByRole("radio", { name: /snake_case/ }).click();
  if (
    (await page.getByLabel("Converted text").inputValue()) !==
    "parse_http_response_value_name\nélan_über"
  )
    throw new Error("Developer identifier conversion failed");
  if ((await input.inputValue()) !== "parseHTTPResponse-value_name\nélan ÜBER")
    throw new Error("Original input changed when switching mode");
  await page.getByRole("button", { name: "Use Output as Input" }).click();
  if (
    (await input.inputValue()) !== "parse_http_response_value_name\nélan_über"
  )
    throw new Error("Use Output as Input failed");
  await page.getByLabel("Fullscreen").first().click();
  if (
    !(await page
      .locator(".cc-w")
      .evaluate((element) => element.classList.contains("fs")))
  )
    throw new Error("Fullscreen failed");
  await page.keyboard.press("Escape");
  await page.getByLabel("Load Sample").click();
  if (!(await input.inputValue()).startsWith("welcome to SpiffyTool"))
    throw new Error("Load Sample failed");
  await page.getByRole("button", { name: "Reset" }).click();
  if ((await input.inputValue()) !== "")
    throw new Error("Reset did not clear input");
  if (
    (await page.locator('[data-mode="upper"]').getAttribute("aria-checked")) !==
    "true"
  )
    throw new Error("Reset did not restore uppercase");
  await input.fill('"hello world." (next sentence.)');
  await page.locator('[data-mode="sentence"]').click();
  if (
    (await page.getByLabel("Converted text").inputValue()) !==
    '"Hello world." (Next sentence.)'
  )
    throw new Error("Sentence opening-punctuation conversion failed");
  await input.fill("dr. smith arrived. next sentence.");
  if (
    (await page.getByLabel("Converted text").inputValue()) !==
    "Dr. smith arrived. Next sentence."
  )
    throw new Error("Sentence abbreviation handling failed");
  await input.fill("one\r\ntwo\rthree\nfour");
  await page.locator('[data-mode="title"]').click();
  const browserLines = (
    await page.getByLabel("Converted text").inputValue()
  ).replaceAll("\n", "|");
  if (browserLines !== "One|Two|Three|Four")
    throw new Error("Browser line conversion failed");
  const prior = "valid input";
  await input.fill(prior);
  await input.fill("a".repeat(1024 * 1024));
  if ((await input.inputValue()).length !== 1024 * 1024)
    throw new Error("Exact 1 MiB ASCII input was rejected");
  await input.fill(prior);
  await page.waitForFunction(
    () =>
      document.querySelector(".cc-w")?.getAttribute("aria-busy") === "false",
  );
  if ((await page.getByLabel("Converted text").inputValue()) !== "Valid Input")
    throw new Error("Stale large-text processing replaced the latest output");
  await input.fill("a".repeat(1024 * 1024 + 1));
  if ((await input.inputValue()) !== prior)
    throw new Error("Oversized typed input replaced the previous valid input");
  if (!(await page.locator(".cc-w .alert").textContent()).includes("1 MiB"))
    throw new Error("Oversized input error is missing");
  await page.locator('input[type="file"]').setInputFiles({
    name: "invalid-utf8.txt",
    mimeType: "text/plain",
    buffer: Buffer.alloc(400_000, 0xff),
  });
  await page
    .locator(".cc-w .alert")
    .filter({ hasText: "Decoded text" })
    .waitFor();
  if ((await input.inputValue()) !== prior)
    throw new Error("Oversized decoded file replaced valid input");
  await page.evaluate(() => {
    const originalText = File.prototype.text;
    File.prototype.text = async function () {
      if (this.name === "delayed.txt") {
        const text = await originalText.call(this);
        return new Promise((resolve) => {
          window.releaseCaseFile = () => resolve(text);
        });
      }
      return originalText.call(this);
    };
  });
  await page.locator('input[type="file"]').setInputFiles({
    name: "delayed.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("stale file"),
  });
  await input.fill("newer than file");
  await page.waitForFunction(
    () => typeof window.releaseCaseFile === "function",
  );
  await page.evaluate(async () => window.releaseCaseFile());
  if ((await input.inputValue()) !== "newer than file")
    throw new Error("Stale file read overwrote newer input");
  await input.fill(
    "<img src=x onerror=alert(1)><script>window.__caseXss=1</script> https://example.invalid/a.png",
  );
  if ((await page.locator(".cc-w img, .cc-w script").count()) !== 0)
    throw new Error("User text was rendered as executable markup");
  if (await page.evaluate(() => window.__caseXss === 1))
    throw new Error("User-provided script executed");
  await input.fill("download me");
  const downloadPromise = page.waitForEvent("download");
  await page.getByLabel("Download TXT").click();
  const download = await downloadPromise;
  if (download.suggestedFilename() !== "converted-text.txt")
    throw new Error("Download filename is incorrect");

  const faqSchema = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) =>
      scripts
        .map((script) => JSON.parse(script.textContent ?? "{}"))
        .find((schema) => schema["@type"] === "FAQPage"),
    );
  const visibleFaqs = await page.locator(".faq .qi").count();
  if (
    !faqSchema ||
    faqSchema.mainEntity.length !== visibleFaqs ||
    visibleFaqs !== 12
  )
    throw new Error("FAQ schema does not match the 12 visible FAQs");
  if (
    await page.getByRole("heading", { name: "Lorem Ipsum Generator" }).count()
  )
    throw new Error("Planned related tool is visible");
  for (const name of ["Word Counter", "Remove Duplicate Lines", "Text Cleaner"])
    if (!(await page.getByRole("heading", { name }).count()))
      throw new Error(`Operational related tool missing: ${name}`);

  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        readText: () =>
          new Promise((resolve) => {
            window.releaseCaseClipboard = () => resolve("stale clipboard");
          }),
        writeText: () => Promise.resolve(),
      },
    });
  });
  await page.getByLabel("Paste").click();
  await input.fill("newer input");
  await page.clock.runFor(120);
  if ((await input.inputValue()) !== "newer input")
    throw new Error("Stale clipboard result overwrote newer input");
  await page.clock.install();
  await page.getByLabel("Copy").click();
  if (!(await page.getByRole("status").textContent()).includes("copied"))
    throw new Error("Copy success notification is missing");
  await page.clock.runFor(1000);
  await page.getByLabel("Copy").click();
  await page.clock.runFor(1600);
  if (!(await page.getByRole("status").textContent()).includes("copied"))
    throw new Error("An older timer cleared the current notification");
  await page.clock.runFor(1000);
  if (await page.getByRole("status").count())
    throw new Error("Notification timer did not clear the current message");

  await page.getByRole("button", { name: "Toggle dark mode" }).click();
  const axe = await new AxeBuilder({ page }).analyze();
  if (axe.violations.length)
    throw new Error(
      `Accessibility violations:\n${axe.violations
        .map(
          (item) =>
            `${item.id}\n${item.nodes.map((node) => `  ${node.target.join(" ")}: ${node.failureSummary}`).join("\n")}`,
        )
        .join("\n")}`,
    );
  await page.screenshot({
    path: "qa/case-converter/desktop-dark.png",
    fullPage: true,
  });
  await context.close();

  const sitemap = await (await fetch(`${baseUrl}/sitemap.xml`)).text();
  if (!sitemap.includes("/tools/case-converter"))
    throw new Error("Case Converter missing from sitemap");
  const initialHtml = await (
    await fetch(`${baseUrl}/tools/case-converter`)
  ).text();
  if (
    !initialHtml.includes("Free Online Case Converter") ||
    !initialHtml.includes("FAQPage")
  )
    throw new Error("SEO content or schema is missing from initial HTML");
  console.log(
    "Case Converter QA passed: 12 modes, size limits, stale-operation guards, download, SEO/schema, safe rendering, responsive layout, fullscreen, dark mode, accessibility and sitemap.",
  );
} finally {
  await browser.close();
}
