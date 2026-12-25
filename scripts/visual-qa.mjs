import { chromium } from "playwright";
import { access, mkdir } from "node:fs/promises";

const browser = await chromium.launch({ channel: process.env.QA_BROWSER_CHANNEL });
const baseUrl = process.env.QA_BASE_URL ?? "http://127.0.0.1:3199";
const reference = process.env.QA_REFERENCE_URL;
await mkdir("qa", { recursive: true });
const cases = [
  ["desktop", 1440, 1000],
  ["tablet", 768, 1024],
  ["mobile", 390, 844],
];

for (const [name, width, height] of cases) {
  const page = await browser.newPage({
    viewport: { width, height },
    colorScheme: "light",
  });
  for (const [label, route] of [["home", "/"], ["tools", "/tools"]]) {
    const baseline = `qa/reference-${label}-${name}.png`;
    if (reference) {
      await page.goto(new URL(route, reference).href, { waitUntil: "networkidle" });
      await page.screenshot({ path: baseline, fullPage: true, animations: "disabled" });
    } else {
      await access(baseline).catch(() => {
        throw new Error(`Missing ${baseline}. Set QA_REFERENCE_URL to a baseline site.`);
      });
    }
    await page.goto(new URL(route, baseUrl).href, { waitUntil: "networkidle" });
    await page.screenshot({
      path: `qa/app-${label}-${name}.png`,
      fullPage: true,
      animations: "disabled",
    });
  }
  await page.close();
}

await browser.close();
