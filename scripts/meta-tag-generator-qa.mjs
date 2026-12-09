import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";

const baseUrl = process.env.QA_BASE_URL ?? "http://localhost:3000";
const route = `${baseUrl}/tools/meta-tag-generator`;
const expectedLabels = [
  "Page Title",
  "Meta Description",
  "Website URL",
  "Canonical URL",
  "Robots Indexing",
  "Robots Link Following",
  "Author Name optional",
  "Character Encoding",
];
const browser = await chromium.launch();

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

try {
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
    ["tablet", 768, 1024],
    ["mobile", 390, 844],
  ]) {
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    const errors = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(route, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Advanced SEO Settings" }).click();
    assert(
      (await page.evaluate(() => document.documentElement.scrollWidth)) <=
        width + 1,
      `${name}: horizontal document overflow`,
    );
    assert(
      (await page.locator("h1").count()) === 1,
      `${name}: expected one H1`,
    );
    for (const label of expectedLabels)
      assert(
        (await page.getByLabel(label).count()) === 1,
        `${name}: missing accessible name ${label}`,
      );
    assert(
      (await page
        .getByRole("switch", { name: "Include responsive viewport tag" })
        .count()) === 1,
      `${name}: missing viewport accessible name`,
    );
    assert(
      (await page
        .getByRole("region", { name: /illustrative Google search preview/ })
        .count()) === 1,
      `${name}: missing preview region name`,
    );
    const axe = await new AxeBuilder({ page }).analyze();
    assert(
      axe.violations.length === 0,
      `${name}: Axe violations: ${axe.violations.map((item) => item.id).join(", ")}`,
    );
    assert(
      errors.length === 0,
      `${name}: console/page errors: ${errors.join(" | ")}`,
    );
    await page.getByLabel("Page Title").fill("x".repeat(5000));
    await page
      .getByLabel("Meta Description", { exact: true })
      .fill("y".repeat(20000));
    assert(
      (await page.evaluate(() => document.documentElement.scrollWidth)) <=
        width + 1,
      `${name}: long input caused horizontal document overflow`,
    );
    await context.close();
  }

  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    acceptDownloads: true,
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(route, { waitUntil: "networkidle" });
  const documentMetadata = await page.evaluate(() => ({
    canonical: document.querySelector('link[rel="canonical"]')?.href,
    description: document.querySelector('meta[name="description"]')?.content,
  }));

  await page.getByLabel("Page Title").focus();
  await page.keyboard.press("Tab");
  assert(
    await page
      .getByLabel("Meta Description", { exact: true })
      .evaluate((element) => element === document.activeElement),
    "keyboard navigation did not reach the description",
  );

  assert(
    (await page.locator(".meta-code-output code").count()) === 0,
    "initial output was not empty",
  );
  await page
    .getByRole("button", { name: "Generate Meta Tags", exact: true })
    .click();
  assert(
    await page.getByText("Page title is required.").isVisible(),
    "required-title validation missing",
  );

  await page.getByLabel("Website URL", { exact: true }).fill("/relative");
  await page.getByLabel("Website URL", { exact: true }).blur();
  assert(
    await page.getByText("Enter a complete HTTP or HTTPS URL.").isVisible(),
    "website URL validation missing",
  );
  await page
    .getByLabel("Website URL", { exact: true })
    .fill("https://example.com/path");
  await page
    .getByLabel("Canonical URL", { exact: true })
    .fill("javascript:alert(1)");
  await page.getByLabel("Canonical URL", { exact: true }).blur();
  assert(
    (await page.getByText("Enter a complete HTTP or HTTPS URL.").count()) >= 1,
    "canonical validation missing",
  );

  await page.getByRole("button", { name: "Load Sample" }).first().click();
  assert(
    (await page.getByLabel("Page Title").inputValue()).includes("SpiffyTool"),
    "sample title missing",
  );
  assert(
    (await page.locator(".meta-code-output code").textContent()).includes(
      'name="description"',
    ),
    "sample output missing",
  );
  await page.getByRole("button", { name: "Reset" }).click();

  await page.getByLabel("Page Title").fill("دليل SEO 😊 & <Safe>");
  await page
    .getByLabel("Meta Description", { exact: true })
    .fill('A "quoted" description & test.\nSecond line.');
  await page
    .getByLabel("Website URL", { exact: true })
    .fill("https://example.com/دليل");
  await page
    .getByLabel("Canonical URL", { exact: true })
    .fill("https://example.com/canonical?x=1&y=2#part");
  await page.getByRole("button", { name: "Advanced SEO Settings" }).click();
  await page
    .getByLabel("Author Name optional", { exact: true })
    .fill("Ayesha & Team");
  await page
    .getByLabel("Character Encoding", { exact: true })
    .selectOption("ISO-8859-1");
  await page
    .getByRole("switch", { name: "Include responsive viewport tag" })
    .click();
  assert(
    (
      await page
        .getByText(/chars ·/)
        .first()
        .textContent()
    ).startsWith("19 chars"),
    "Unicode code-point count changed",
  );
  assert(
    (await page
      .getByRole("button", { name: "Desktop" })
      .getAttribute("aria-pressed")) === "true",
    "desktop preview not selected",
  );
  await page.getByRole("button", { name: "Mobile" }).click();
  assert(
    (await page
      .getByRole("button", { name: "Mobile" })
      .getAttribute("aria-pressed")) === "true",
    "mobile preview failed",
  );

  for (const [robotsIndex, robotsFollow] of [
    ["index", "follow"],
    ["index", "nofollow"],
    ["noindex", "follow"],
    ["noindex", "nofollow"],
  ]) {
    await page
      .getByLabel("Robots Indexing", { exact: true })
      .selectOption(robotsIndex);
    await page
      .getByLabel("Robots Link Following", { exact: true })
      .selectOption(robotsFollow);
    await page
      .getByRole("button", { name: "Generate Meta Tags", exact: true })
      .click();
    assert(
      (await page.locator(".meta-code-output code").textContent()).includes(
        `content="${robotsIndex}, ${robotsFollow}"`,
      ),
      `robots ${robotsIndex}, ${robotsFollow} failed`,
    );
  }

  const code = await page.locator(".meta-code-output code").textContent();
  assert(
    code.startsWith('<meta charset="ISO-8859-1">'),
    "charset output failed",
  );
  assert(!code.includes("viewport"), "viewport output was not omitted");
  assert(
    code.includes("دليل SEO 😊 &amp; &lt;Safe&gt;"),
    "Unicode/text escaping failed",
  );
  assert(
    code.includes("&quot;quoted&quot; description &amp; test."),
    "attribute escaping failed",
  );
  assert(
    code.includes('name="author" content="Ayesha &amp; Team"'),
    "author output failed",
  );
  assert(code.includes("x=1&amp;y=2#part"), "canonical output failed");
  assert(
    JSON.stringify(documentMetadata) ===
      JSON.stringify(
        await page.evaluate(() => ({
          canonical: document.querySelector('link[rel="canonical"]')?.href,
          description: document.querySelector('meta[name="description"]')
            ?.content,
        })),
      ),
    "user input changed SpiffyTool document metadata",
  );

  await page.getByRole("button", { name: "Copy Code" }).click();
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  assert(
    clipboard.replaceAll("\r\n", "\n") === code,
    "clipboard content mismatch",
  );
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: "Copy Code" }).click();
  await page.waitForTimeout(1300);
  assert(
    await page.getByText("Meta tags copied to clipboard.").isVisible(),
    "older notification timer cleared the newer message",
  );

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download HTML" }).click();
  const download = await downloadPromise;
  assert(
    download.suggestedFilename() === "meta-tags.html",
    "download filename changed",
  );
  const stream = await download.createReadStream();
  let downloaded = "";
  for await (const chunk of stream) downloaded += chunk.toString("utf8");
  assert(downloaded === `${code}\n`, "downloaded content mismatch");
  const repeatedDownloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download HTML" }).click();
  const repeatedDownload = await repeatedDownloadPromise;
  assert(
    repeatedDownload.suggestedFilename() === "meta-tags.html",
    "repeated download failed",
  );

  await page.getByLabel("Page Title").fill("Changed title");
  assert(
    await page.getByRole("button", { name: "Copy Code" }).isDisabled(),
    "stale copy remained enabled",
  );
  assert(
    await page.getByRole("button", { name: "Download HTML" }).isDisabled(),
    "stale download remained enabled",
  );
  assert(
    await page.getByText(/Inputs changed/).isVisible(),
    "stale warning missing",
  );
  await page
    .getByRole("button", { name: "Generate Meta Tags", exact: true })
    .click();
  assert(
    !(await page.getByRole("button", { name: "Copy Code" }).isDisabled()),
    "regeneration did not refresh output",
  );

  await page.getByRole("button", { name: "Fullscreen" }).click();
  assert(await page.locator(".meta-code.fs").isVisible(), "fullscreen failed");
  await page.keyboard.press("Escape");
  assert(
    (await page.locator(".meta-code.fs").count()) === 0,
    "Escape did not exit fullscreen",
  );
  await page.getByRole("button", { name: "Toggle dark mode" }).click();
  await page.waitForFunction(() =>
    document.documentElement.classList.contains("dark"),
  );

  await page
    .getByLabel("Page Title")
    .fill("</title><script>window.__xss=1</script>");
  await page
    .getByLabel("Meta Description", { exact: true })
    .fill('\"><img src=x onerror="window.__xss=2">');
  await page
    .getByRole("button", { name: "Generate Meta Tags", exact: true })
    .click();
  assert(
    !(await page.evaluate(() => "__xss" in window)),
    "XSS payload executed",
  );
  assert(
    (await page.locator(".meta-code-output script").count()) === 0,
    "script node was created in output",
  );

  await page.getByRole("button", { name: "Reset" }).click();
  assert(
    (await page.locator(".meta-code-output code").count()) === 0,
    "reset did not clear output",
  );
  assert(
    await page.getByRole("button", { name: "Download HTML" }).isDisabled(),
    "reset did not disable download",
  );

  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("denied")) },
    }),
  );
  await page.getByRole("button", { name: "Load Sample" }).first().click();
  await page.getByRole("button", { name: "Copy Code" }).click();
  assert(
    await page.getByText("Clipboard access is unavailable.").isVisible(),
    "clipboard failure was not reported",
  );

  assert(
    errors.length === 0,
    `workflow console/page errors: ${errors.join(" | ")}`,
  );
  await context.close();
  console.log(
    "Meta Tag Generator QA passed: 3 viewports, Axe, accessibility names, workflow, clipboard, download, security and lifecycle checks.",
  );
} finally {
  await browser.close();
}
