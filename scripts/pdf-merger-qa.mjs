import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

const base = process.env.QA_BASE_URL || "http://127.0.0.1:3000";
const files = [
  "C:/Users/dell/Downloads/ai-detection-report.pdf",
  "C:/Users/dell/Downloads/Invoice-KCINLT7I-0002.pdf",
];
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1100 } });
const page = await context.newPage();
await mkdir("artifacts/pdf-merger", { recursive: true });
const reference = await context.newPage();
await reference.goto("file:///C:/Users/dell/Downloads/ToolNest%20%E2%80%94%20PDF%20Merger.html", { waitUntil: "load" });
await reference.screenshot({ path: "artifacts/pdf-merger/reference-initial.png", fullPage: true });
await reference.locator('[data-r="file"]').setInputFiles(files);
await reference.getByText("Selected PDF Files").waitFor({ timeout: 30000 });
await reference.screenshot({ path: "artifacts/pdf-merger/reference-configured.png", fullPage: true });
await reference.close();
await page.goto(`${base}/tools/pdf-merger`, { waitUntil: "networkidle" });
await page.screenshot({ path: "artifacts/pdf-merger/initial.png", fullPage: true });
await page.locator(".pdf-dropzone input").setInputFiles(files);
await page.getByText("Selected PDF Files").waitFor();
if ((await page.locator(".pdf-doc").count()) !== 2) throw new Error("Two PDF rows were not created.");
if ((await page.locator(".pdf-head-actions select option").count()) !== 7) throw new Error("Sort modes are incomplete.");
await page.locator(".pdf-doc").first().getByTitle("Page selection").click();
await page.locator(".pdf-doc").first().getByRole("button", { name: "Odd Pages" }).click();
await page.locator(".pdf-doc").first().getByTitle("Rotate right").click();
await page.getByRole("button", { name: /Document Metadata/ }).click();
await page.getByRole("textbox", { name: "Author" }).fill("ToolNest QA");
await page.screenshot({ path: "artifacts/pdf-merger/configured.png", fullPage: true });
await page.getByRole("button", { name: "Merge PDFs", exact: true }).click();
await page.getByText("Your PDFs Have Been Merged").waitFor({ timeout: 30000 });
await page.getByRole("button", { name: /Preview Merged PDF/ }).click();
await page.locator(".pdf-modal").waitFor();
await page.screenshot({ path: "artifacts/pdf-merger/preview.png" });
await page.getByRole("button", { name: "Close", exact: true }).click();
const download = page.waitForEvent("download");
await page.getByRole("button", { name: /Download Merged PDF/ }).click();
await download;
const accessibility = await new AxeBuilder({ page }).analyze();
const serious = accessibility.violations.filter((item) => ["serious", "critical"].includes(item.impact));
if (serious.length) {
  console.error(JSON.stringify(serious.map((item) => ({ id: item.id, nodes: item.nodes.map((node) => node.target) })), null, 2));
  throw new Error(`Accessibility violations: ${serious.map((item) => item.id).join(", ")}`);
}
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({ path: "artifacts/pdf-merger/mobile.png", fullPage: true });
console.log("PDF Merger browser QA passed: upload, controls, merge, preview, download, desktop/mobile, accessibility.");
await browser.close();
