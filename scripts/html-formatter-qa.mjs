import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";

const baseUrl = process.env.QA_BASE_URL ?? "http://127.0.0.1:3100";
const browser = await chromium.launch({ headless: true });
const checks = [];
const check = (name, passed) => {
  checks.push([name, Boolean(passed)]);
  if (!passed) process.exitCode = 1;
};

try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  await page.goto(`${baseUrl}/tools/html-formatter`, {
    waitUntil: "networkidle",
  });

  check("one H1", (await page.locator("h1").count()) === 1);
  check(
    "H1",
    await page
      .getByRole("heading", { name: "HTML Formatter & Beautifier", level: 1 })
      .isVisible(),
  );
  check(
    "SEO title",
    (await page.title()) ===
      "HTML Formatter & Beautifier – Format HTML Online — SpiffyTool",
  );
  check(
    "meta description",
    (await page.locator('meta[name="description"]').getAttribute("content")) ===
      "Format, beautify and minify HTML online for free. Customize indentation, format embedded CSS and JavaScript, and process code privately in your browser.",
  );
  check(
    "canonical route",
    (
      await page.locator('link[rel="canonical"]').getAttribute("href")
    )?.endsWith("/tools/html-formatter"),
  );
  check(
    "processing notice",
    (await page.getByRole("note").textContent())?.includes("may be normalized"),
  );

  const input = page.getByLabel("HTML input");
  await page.getByRole("button", { name: "Advanced Options" }).click();
  const embeddedSwitch = page.getByRole("switch", {
    name: "Format Inline CSS and JavaScript",
  });
  check(
    "embedded formatting defaults off",
    (await embeddedSwitch.getAttribute("aria-checked")) === "false",
  );

  const source =
    '<p title="1 > 0">Hello <strong>世界 🌍</strong> !</p><pre>  a\n b </pre><!--first\nkeep--><script>const x = 1 < 2;</script>';
  await input.fill(source);
  await page.getByRole("button", { name: "Minify HTML", exact: true }).click();
  await page.getByText("HTML minified.").waitFor();
  const minified = await page.getByLabel("Read-only HTML output").textContent();
  check(
    "conservative minification",
    [
      "世界 🌍",
      "Hello",
      " a",
      "<!--first",
      "keep-->",
      "const x = 1 < 2;",
      'title="1 > 0"',
    ].every((value) => minified?.includes(value)),
  );
  check(
    "multiline comment highlighting",
    (await page.locator(".code-output .t-comment").count()) >= 2,
  );
  check(
    "quoted greater-than highlighting",
    (await page.locator(".code-output .t-string").allTextContents()).includes(
      '"1 > 0"',
    ),
  );

  await page
    .getByRole("switch", { name: "Preserve Existing Line Breaks" })
    .click();
  check(
    "settings invalidate output",
    (await page.getByLabel("Read-only HTML output").count()) === 0,
  );
  await input.fill("<div><span>changed</span></div>");
  check(
    "input invalidates output",
    (await page.getByLabel("Read-only HTML output").count()) === 0,
  );
  await page.getByRole("button", { name: "Format HTML", exact: true }).click();
  await page.getByText("HTML formatted.").waitFor();
  const formatted = (
    await page.locator(".code-output .code-line code").allTextContents()
  ).join("\n");
  await page.getByRole("button", { name: "Copy", exact: true }).click();
  check(
    "copy output",
    (await page.evaluate(() => navigator.clipboard.readText())) === formatted,
  );
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download HTML", exact: true }).click(),
  ]);
  check("download filename", download.suggestedFilename() === "formatted.html");

  await page.getByRole("button", { name: "Reset" }).click();
  check("reset clears input", (await input.inputValue()) === "");
  await page.getByRole("button", { name: "Advanced Options" }).click();
  check(
    "reset restores embedded default",
    (await embeddedSwitch.getAttribute("aria-checked")) === "false",
  );
  await page.locator('input[type="file"]').setInputFiles({
    name: "uploaded.htm",
    mimeType: "text/html",
    buffer: Buffer.from("<main>uploaded</main>"),
  });
  await page.waitForFunction(
    () =>
      document.querySelector('[aria-label="HTML input"]')?.value ===
      "<main>uploaded</main>",
  );
  check("upload HTML", (await input.inputValue()).includes("uploaded"));
  await page.getByLabel("Clear").click();
  check("clear", (await input.inputValue()) === "");
  await page.getByLabel("Load Sample").first().click();
  check("sample", (await input.inputValue()).includes("HTML Formatter"));

  await input.fill(
    "<img src=x onerror=alert(1)><script>window.__htmlFormatterRan=true</script>",
  );
  await page.getByRole("button", { name: "Format HTML", exact: true }).click();
  await page.getByText("HTML formatted.").waitFor();
  check(
    "user script not executed",
    !(await page.evaluate(() => window.__htmlFormatterRan === true)),
  );
  check(
    "user HTML not rendered",
    (await page
      .locator(".output-editor img, .output-editor script")
      .count()) === 0,
  );
  await page.getByRole("button", { name: "Fullscreen" }).first().click();
  check(
    "fullscreen",
    await page.locator(".html-workspace .wsp.fs").isVisible(),
  );
  await page.keyboard.press("Escape");
  check("fullscreen Escape", (await page.locator(".wsp.fs").count()) === 0);
  check(
    "no hydration errors",
    !consoleErrors.some((message) =>
      message.toLowerCase().includes("hydration"),
    ),
  );

  const serious = (await new AxeBuilder({ page }).analyze()).violations.filter(
    (violation) => ["serious", "critical"].includes(violation.impact ?? ""),
  );
  check("serious accessibility violations", serious.length === 0);
  if (serious.length) console.log("AXE", JSON.stringify(serious, null, 2));

  for (const [name, width, height] of [
    ["tablet", 768, 1024],
    ["mobile", 390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    check(`${name} responsive`, overflow <= 1);
  }
  await context.close();

  const sitemap = await (await fetch(`${baseUrl}/sitemap.xml`)).text();
  check("tool in sitemap", sitemap.includes("/tools/html-formatter"));
  for (const [name, passed] of checks)
    console.log(`${passed ? "PASS" : "FAIL"}: ${name}`);
} finally {
  await browser.close();
}
