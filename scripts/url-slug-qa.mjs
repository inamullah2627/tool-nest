import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

const baseUrl = process.env.QA_BASE_URL ?? "http://127.0.0.1:3101";
await mkdir("qa/url-slug-generator", { recursive: true });
const browser = await chromium.launch();

try {
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
    ["tablet", 768, 1024],
    ["mobile", 390, 844],
  ]) {
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    await page.goto(`${baseUrl}/tools/url-slug-generator`, {
      waitUntil: "networkidle",
    });
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    if (overflow > 1)
      throw new Error(`${name}: ${overflow}px horizontal overflow`);
    await page.screenshot({
      path: `qa/url-slug-generator/${name}.png`,
      fullPage: true,
    });
    await page.getByRole("button", { name: "Load sample" }).click();
    const slug = await page
      .getByPlaceholder("Your slug will appear here")
      .inputValue();
    if (slug !== "10-best-seo-tools-for-web-developers")
      throw new Error(`${name}: default slug generation failed: ${slug}`);
    await context.close();
  }

  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    permissions: ["clipboard-read", "clipboard-write"],
    acceptDownloads: true,
  });
  const page = await context.newPage();
  await page.goto(`${baseUrl}/tools/url-slug-generator`, {
    waitUntil: "networkidle",
  });
  await page
    .getByPlaceholder("Enter your page title, blog post title or text...")
    .fill("Café हिंदी Guide Guide 2026");
  await page.getByRole("switch", { name: "Remove Numbers" }).click();
  await page.getByRole("switch", { name: "Remove Duplicate Words" }).click();
  if (
    (await page.getByPlaceholder("Your slug will appear here").inputValue()) !==
    "cafe-हिंदी-guide"
  )
    throw new Error("Unicode/options output failed");
  const preserveWords = page.getByRole("switch", {
    name: "Preserve Complete Words",
  });
  if (!(await preserveWords.isDisabled()))
    throw new Error("Complete-word option should be disabled without a limit");
  await page.getByRole("switch", { name: "Enable Character Limit" }).click();
  if (await preserveWords.isDisabled())
    throw new Error("Complete-word option did not enable with the limit");
  await page.locator('input[type="number"]').fill("2");
  await page.getByRole("switch", { name: "Remove Special Characters" }).click();
  await page
    .getByPlaceholder("Enter your page title, blog post title or text...")
    .fill("𐐀𐐁𐐂");
  if (
    (await page.getByPlaceholder("Your slug will appear here").inputValue()) !==
    "𐐨𐐩"
  )
    throw new Error("Unicode code-point truncation failed");
  await page.getByRole("button", { name: "Reset" }).click();
  await page
    .getByPlaceholder("Enter your page title, blog post title or text...")
    .fill("Café 東京");
  await page
    .getByPlaceholder("https://example.com/blog/")
    .fill("javascript:alert(1)");
  await page
    .getByText("Enter a complete URL beginning with http:// or https://.")
    .waitFor();
  await page
    .getByPlaceholder("https://example.com/blog/")
    .fill("https://example.com/blog");
  const displayedUrl = await page.getByLabel("Full URL preview").textContent();
  await page.getByRole("button", { name: "Copy Full URL" }).click();
  const copiedUrl = await page.evaluate(() => navigator.clipboard.readText());
  if (displayedUrl?.trim() !== copiedUrl)
    throw new Error(
      `Displayed and copied URLs differ: ${displayedUrl} / ${copiedUrl}`,
    );
  if (!copiedUrl.includes("%E6%9D%B1%E4%BA%AC"))
    throw new Error(`Full URL is not encoded: ${copiedUrl}`);
  await page
    .getByPlaceholder("https://example.com/blog/")
    .fill("https://user:secret@example.com/blog");
  await page.getByText("Remove the username and password").waitFor();
  await page
    .getByPlaceholder("https://example.com/blog/")
    .fill("https://example.com/blog");
  await page.getByRole("button", { name: "Bulk Generator" }).click();
  await page
    .getByLabel("Bulk titles")
    .fill("Hello World\n!!!\nhello world\n東京");
  if (
    (await page.getByLabel("Generated slugs").inputValue()) !==
    "hello-world\n\nhello-world\n東京"
  )
    throw new Error("Bulk order/output failed");
  await page.getByText("1 empty").waitFor();
  await page.getByText("1 duplicate slugs").waitFor();
  await page.getByRole("button", { name: "Copy all slugs" }).click();
  const bulkClipboard = await page.evaluate(() =>
    navigator.clipboard.readText(),
  );
  const expectedBulk = await page.getByLabel("Generated slugs").inputValue();
  if (bulkClipboard.replace(/\r\n?/gu, "\n") !== expectedBulk)
    throw new Error(
      `Bulk clipboard output failed: ${JSON.stringify(bulkClipboard)}`,
    );
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download slugs as TXT" }).click();
  const download = await downloadPromise;
  if (download.suggestedFilename() !== "generated-slugs.txt")
    throw new Error("Bulk download filename failed");
  const downloadText = await (
    await import("node:fs/promises")
  ).readFile(await download.path(), "utf8");
  if (downloadText !== expectedBulk)
    throw new Error("Bulk download content failed");
  await page.getByRole("button", { name: "Download slugs as TXT" }).click();
  const violations = await new AxeBuilder({ page }).analyze();
  if (violations.violations.length)
    throw new Error(
      `Accessibility violations: ${violations.violations.map((item) => item.id).join(", ")}`,
    );
  await page.evaluate(() =>
    document.documentElement.setAttribute("data-theme", "dark"),
  );
  await page.screenshot({
    path: "qa/url-slug-generator/desktop-dark.png",
    fullPage: true,
  });
  const sitemap = await (
    await page.request.get(`${baseUrl}/sitemap.xml`)
  ).text();
  if (!sitemap.includes("/tools/url-slug-generator"))
    throw new Error("Tool missing from sitemap");
  await page.evaluate(() => {
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: async () => {
        throw new DOMException(
          "Clipboard access denied by QA",
          "NotAllowedError",
        );
      },
    });
  });
  await page.getByRole("button", { name: "Single Slug" }).click();
  await page.getByRole("button", { name: "Copy Slug" }).click();
  await page.getByText("Clipboard access is unavailable").waitFor();
  await context.close();
  console.log(
    "URL Slug Generator QA passed: responsive layout, single/bulk generation, Unicode, settings, URL validation, accessibility, dark mode and sitemap.",
  );
} finally {
  await browser.close();
}
