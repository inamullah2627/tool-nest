import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";

const baseUrl = process.env.QA_BASE_URL ?? "http://127.0.0.1:3000";
const checks = [];
const check = (name, passed) => checks.push([name, Boolean(passed)]);
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  permissions: ["clipboard-read", "clipboard-write"],
  acceptDownloads: true,
});
const page = await context.newPage();
const externalRequests = [];
page.on("request", (request) => {
  if (!request.url().startsWith(baseUrl)) externalRequests.push(request.url());
});

const response = await page.goto(`${baseUrl}/tools/word-counter`, {
  waitUntil: "networkidle",
});
check("route responds", response?.status() === 200);
check(
  "meta title",
  (await page.title()) ===
    "Free Online Word Counter – Count Words & Characters — SpiffyTool",
);
check(
  "meta description",
  (await page.locator('meta[name="description"]').getAttribute("content")) ===
    "Count words, characters, sentences and paragraphs online for free. Check reading time, speaking time and keyword frequency privately in your browser.",
);
check(
  "canonical route",
  (await page.locator('link[rel="canonical"]').getAttribute("href"))?.endsWith(
    "/tools/word-counter",
  ),
);
check("one H1", (await page.locator("h1").count()) === 1);
check(
  "Twitter large image",
  (await page.locator('meta[name="twitter:card"]').getAttribute("content")) ===
    "summary_large_image",
);
check(
  "no meta keywords",
  (await page.locator('meta[name="keywords"]').count()) === 0,
);

const schemas = await page
  .locator('script[type="application/ld+json"]')
  .evaluateAll((elements) =>
    elements.map((element) => JSON.parse(element.textContent)),
  );
check(
  "BreadcrumbList schema",
  schemas.some((schema) => schema["@type"] === "BreadcrumbList"),
);
check(
  "WebApplication schema",
  schemas.some((schema) => schema["@type"] === "WebApplication"),
);
const faqSchema = schemas.find((schema) => schema["@type"] === "FAQPage");
const visibleFaqs = await page.locator(".faq .qi").count();
check("12 visible FAQs", visibleFaqs === 12);
check(
  "FAQ schema matches visible FAQs",
  faqSchema?.mainEntity?.length === visibleFaqs,
);
check(
  "planned related tool removed",
  !(await page
    .locator("text=Lorem Ipsum Generator")
    .isVisible()
    .catch(() => false)),
);
check(
  "operational related tools",
  (await page.locator(".related-heading + .fcg .tc").allTextContents()).every(
    (text) => !text.includes("Coming Soon"),
  ),
);

const editor = page.getByLabel("Text to analyze");
await editor.fill("Hello world. Hello again!");
await page.getByText("Up to date", { exact: true }).waitFor();
check(
  "live word count",
  await page
    .locator(".sc")
    .filter({ hasText: "Words" })
    .getByText("4", { exact: true })
    .isVisible(),
);
check(
  "live sentence count",
  await page
    .locator(".sc")
    .filter({ hasText: "Sentences" })
    .getByText("2", { exact: true })
    .isVisible(),
);
check(
  "keyword density",
  (await page.locator(".kr").first().innerText()).includes("50.0%"),
);

await editor.fill("Dr. Smith left. Mr. Jones stayed. J. R. R. Tolkien wrote.");
await page.getByText("Up to date", { exact: true }).waitFor();
check(
  "sentence abbreviation regression",
  await page
    .locator(".sc")
    .filter({ hasText: "Sentences" })
    .getByText("3", { exact: true })
    .isVisible(),
);

await page.getByRole("button", { name: "Load Sample" }).click();
await page.getByText("Up to date", { exact: true }).waitFor();
check(
  "sample action",
  (await editor.inputValue()).startsWith("Writing is rewriting."),
);
await page.getByRole("button", { name: "Clear Text" }).click();
check("clear action", (await editor.inputValue()) === "");
check(
  "clear resets words",
  await page
    .locator(".sc")
    .filter({ hasText: "Words" })
    .getByText("0", { exact: true })
    .isVisible(),
);

await page.evaluate(async () =>
  navigator.clipboard.writeText("Clipboard text works."),
);
await page.getByRole("button", { name: "Paste Text" }).click();
await page.waitForFunction(
  () =>
    document.querySelector('[aria-label="Text to analyze"]')?.value ===
    "Clipboard text works.",
);
await page.getByText("Up to date", { exact: true }).waitFor();
check(
  "clipboard paste",
  (await editor.inputValue()) === "Clipboard text works.",
);
await page.getByRole("button", { name: "Copy Text" }).click();
check(
  "clipboard copy",
  (await page.evaluate(() => navigator.clipboard.readText())) ===
    "Clipboard text works.",
);
await page.waitForTimeout(1000);
await page.getByRole("button", { name: "Copy Text" }).click();
await page.waitForTimeout(1600);
check(
  "new notification survives old timer",
  await page.getByText("Text copied to clipboard.").isVisible(),
);
await page.waitForTimeout(900);
check(
  "notification eventually clears",
  !(await page
    .getByText("Text copied to clipboard.")
    .isVisible()
    .catch(() => false)),
);

await page.locator('input[type="file"]').setInputFiles({
  name: "notes.txt",
  mimeType: "text/plain",
  buffer: Buffer.from("Uploaded text file."),
});
await page.getByText("Text file loaded.").waitFor();
check("TXT upload", (await editor.inputValue()) === "Uploaded text file.");
const downloadPromise = page.waitForEvent("download");
await page.getByRole("button", { name: "Download Text", exact: true }).click();
const download = await downloadPromise;
check(
  "text download filename",
  download.suggestedFilename() === "spiffytool-text.txt",
);

await page.locator('input[type="file"]').setInputFiles({
  name: "notes.pdf",
  mimeType: "application/pdf",
  buffer: Buffer.from("not text"),
});
check(
  "upload type validation",
  await page.getByText(/plain .txt file/).isVisible(),
);

await editor.fill("valid text");
await editor.evaluate((element) => {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLTextAreaElement.prototype,
    "value",
  ).set;
  setter.call(element, "a".repeat(1024 * 1024 + 1));
  element.dispatchEvent(new Event("input", { bubbles: true }));
});
check(
  "oversize edit retains previous input",
  (await editor.inputValue()) === "valid text",
);
check(
  "UTF-8 limit error",
  await page
    .getByText(/1,048,576 UTF-8 bytes/)
    .first()
    .isVisible(),
);

await page.locator('input[type="file"]').setInputFiles({
  name: "invalid-utf8.txt",
  mimeType: "text/plain",
  buffer: Buffer.alloc(400_000, 0xff),
});
check(
  "decoded text size validation",
  await page.getByText(/Text exceeds the 1 MiB/).isVisible(),
);

await editor.fill("worker warmup");
await page.getByText("Up to date", { exact: true }).waitFor();
await editor.evaluate((element) => {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLTextAreaElement.prototype,
    "value",
  ).set;
  setter.call(element, "word ".repeat(100_000));
  element.dispatchEvent(new Event("input", { bubbles: true }));
});
await editor.fill("final text");
await page.getByText("Up to date", { exact: true }).waitFor();
check(
  "stale worker result rejected",
  await page
    .locator(".sc")
    .filter({ hasText: "Words" })
    .getByText("2", { exact: true })
    .isVisible(),
);

await editor.fill(
  '<script>window.__xss=true</script><img src="https://invalid.example/track.png"> https://invalid.example/page',
);
await page.getByText("Up to date", { exact: true }).waitFor();
check(
  "pasted markup remains plain text",
  !(await page.evaluate(() => Boolean(window.__xss))) &&
    (await page
      .locator(".word-workspace script,.word-workspace img")
      .count()) === 0,
);
check(
  "pasted URLs do not load",
  !externalRequests.some((url) => url.includes("invalid.example")),
);

await page.getByRole("button", { name: "Fullscreen" }).click();
check(
  "fullscreen enabled",
  await page.locator(".word-workspace.fs").isVisible(),
);
await page.keyboard.press("Escape");
check(
  "Escape exits fullscreen",
  (await page.locator(".word-workspace.fs").count()) === 0,
);

for (const [name, width, height] of [
  ["desktop", 1440, 1000],
  ["tablet", 768, 1024],
  ["mobile", 390, 844],
]) {
  await page.setViewportSize({ width, height });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - innerWidth,
  );
  check(`${name} responsive`, overflow <= 0);
}

await page.setViewportSize({ width: 1440, height: 1000 });
const serious = (await new AxeBuilder({ page }).analyze()).violations.filter(
  (violation) => ["serious", "critical"].includes(violation.impact ?? ""),
);
check("no serious accessibility violations", serious.length === 0);
if (serious.length) console.log("AXE", JSON.stringify(serious, null, 2));

const initialHtml = await (await fetch(`${baseUrl}/tools/word-counter`)).text();
check(
  "supporting content in initial HTML",
  initialHtml.includes("Understanding Word Count and Text Statistics"),
);
const sitemap = await (await fetch(`${baseUrl}/sitemap.xml`)).text();
check("tool in sitemap", sitemap.includes("/tools/word-counter"));
const robots = await (await fetch(`${baseUrl}/robots.txt`)).text();
check("indexable robots", robots.includes("Allow: /"));

for (const href of [
  "/tools/case-converter",
  "/tools/remove-duplicate-lines",
  "/tools/text-cleaner",
  "/tools/category/text",
]) {
  check(`internal link ${href}`, (await fetch(`${baseUrl}${href}`)).ok);
}

for (const [name, passed] of checks)
  console.log(`${passed ? "PASS" : "FAIL"}: ${name}`);
await browser.close();
if (checks.some(([, passed]) => !passed)) process.exitCode = 1;
