import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

const baseUrl = process.env.QA_BASE_URL ?? "http://127.0.0.1:3104";
await mkdir("qa/date-calculator", { recursive: true });
const browser = await chromium.launch();

try {
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
    ["tablet", 768, 1024],
    ["mobile", 390, 844],
  ]) {
    const context = await browser.newContext({ viewport: { width, height } });
    const page = await context.newPage();
    await page.goto(`${baseUrl}/tools/date-difference-calculator`, {
      waitUntil: "networkidle",
    });
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    if (overflow > 1)
      throw new Error(`${name}: ${overflow}px horizontal overflow`);
    await page
      .getByRole("textbox", { name: "Start Date", exact: true })
      .fill("2024-01-01");
    await page
      .getByRole("textbox", { name: "End Date", exact: true })
      .fill("2025-01-01");
    await page.getByRole("button", { name: "Calculate Difference" }).click();
    await page
      .locator(".calculator-primary > b")
      .filter({ hasText: "366 Days" })
      .waitFor();
    await page.screenshot({
      path: `qa/date-calculator/${name}.png`,
      fullPage: true,
    });
    await context.close();
  }

  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  await page.goto(`${baseUrl}/tools/date-difference-calculator`, {
    waitUntil: "networkidle",
  });

  const expectedTitle =
    "Date Difference Calculator – Days Between Dates — SpiffyTool";
  if ((await page.title()) !== expectedTitle)
    throw new Error(`Unexpected title: ${await page.title()}`);
  const description = await page
    .locator('meta[name="description"]')
    .getAttribute("content");
  if (
    description !==
    "Calculate days, weeks, months and years between dates for free. Count business days, exclude holidays, and add or subtract dates online."
  )
    throw new Error(`Unexpected meta description: ${description}`);
  if ((await page.locator("h1").count()) !== 1)
    throw new Error("Expected exactly one H1");
  await page
    .getByRole("button", { name: "Use today for Start Date" })
    .first()
    .waitFor();
  await page
    .getByRole("button", { name: "Use today for End Date" })
    .first()
    .waitFor();

  const differenceTab = page.getByRole("tab", { name: "Date Difference" });
  await differenceTab.focus();
  await differenceTab.press("ArrowRight");
  await page
    .getByRole("tab", { name: "Add / Subtract Dates" })
    .evaluate((node) => {
      if (document.activeElement !== node)
        throw new Error("ArrowRight did not move tab focus");
    });
  await page.getByRole("tab", { name: "Add / Subtract Dates" }).press("Home");
  await differenceTab.evaluate((node) => {
    if (document.activeElement !== node)
      throw new Error("Home did not move tab focus");
  });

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
  if (JSON.stringify(visibleFaqs) !== JSON.stringify(schemaFaqs))
    throw new Error("Visible FAQ content does not match FAQPage schema");

  await page.getByRole("tab", { name: "Add / Subtract Dates" }).click();
  await page.getByLabel("Starting Date", { exact: true }).fill("2025-01-31");
  await page.getByLabel("Months").fill("1");
  await page.getByRole("button", { name: "Calculate Date" }).click();
  await page
    .locator(".calculator-primary > b")
    .filter({ hasText: "February 28, 2025" })
    .waitFor();
  await page.getByText(/End-of-month adjustment/).waitFor();
  await page.getByLabel("Months").fill("2");
  await page.getByText("Inputs changed", { exact: true }).waitFor();

  await page.getByRole("button", { name: "Calculate Date" }).click();
  await page.waitForTimeout(1800);
  await page.getByRole("button", { name: "Calculate Date" }).click();
  await page.waitForTimeout(500);
  await page.getByText("Calculation completed.", { exact: true }).waitFor();

  await page.getByRole("tab", { name: "Business Days" }).click();
  await page
    .getByRole("textbox", { name: "Start Date", exact: true })
    .fill("2026-06-01");
  await page
    .getByRole("textbox", { name: "End Date", exact: true })
    .fill("2026-06-08");
  await page.getByRole("button", { name: /Exclude Holidays/ }).click();
  await page.getByLabel("Holiday date").fill("2026-06-02");
  await page.getByRole("button", { name: "Add Holiday" }).click();
  await page
    .getByRole("button", { name: "Calculate Business Days", exact: true })
    .click();
  await page.getByText("4 Business Days", { exact: true }).waitFor();

  const axe = await new AxeBuilder({ page }).analyze();
  if (axe.violations.length)
    throw new Error(
      `Accessibility violations: ${axe.violations.map((item) => `${item.id}: ${item.nodes.map((node) => node.html).join(" | ")}`).join("; ")}`,
    );
  await page.evaluate(() =>
    document.documentElement.setAttribute("data-theme", "dark"),
  );
  await page.screenshot({
    path: "qa/date-calculator/desktop-dark.png",
    fullPage: true,
  });
  const sitemap = await (
    await page.request.get(`${baseUrl}/sitemap.xml`)
  ).text();
  if (
    !sitemap.includes("/tools/date-difference-calculator") ||
    !sitemap.includes("/tools/category/calculators")
  )
    throw new Error("Calculator route or category missing from sitemap");
  await context.close();
  console.log(
    "Date Calculator QA passed: responsive layout, date difference, leap year, month-end adjustment, stale output, business days, holidays, accessibility, dark mode and sitemap.",
  );
} finally {
  await browser.close();
}
