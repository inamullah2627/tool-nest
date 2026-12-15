import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

const baseUrl = process.env.QA_BASE_URL ?? "http://127.0.0.1:3100";
await mkdir("qa/contact", { recursive: true });
const browser = await chromium.launch({
  channel: process.env.QA_BROWSER_CHANNEL,
});
const endpoint =
  process.env.NEXT_PUBLIC_CONTACT_API_URL ??
  "https://contact.example.test/api/contact";
const turnstileUrl =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

async function mockWidget(context) {
  await context.route(turnstileUrl, (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: "window.turnstile = {render(el, options) { el.dataset.action = options.action; options.callback('test-token'); return 'mock-widget'; }, reset() {}, remove() {} };",
    }),
  );
}

try {
  for (const [name, width, height] of [
    ["desktop", 1440, 1000],
    ["tablet", 768, 1024],
    ["mobile", 390, 844],
  ]) {
    const context = await browser.newContext({ viewport: { width, height } });
    await mockWidget(context);
    const page = await context.newPage();
    const response = await page.goto(`${baseUrl}/contact`, {
      waitUntil: "networkidle",
      timeout: 90_000,
    });
    if (!response?.ok()) throw new Error(`${name}: contact page did not load`);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    if (overflow > 1)
      throw new Error(`${name}: ${overflow}px horizontal overflow`);
    await page.screenshot({ path: `qa/contact/${name}.png`, fullPage: true });
    await context.close();
  }

  const context = await browser.newContext({
    viewport:
      process.env.QA_CONTACT_MOBILE === "true"
        ? { width: 390, height: 844 }
        : { width: 1440, height: 1000 },
  });
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.origin === new URL(baseUrl).origin
      ? route.fallback()
      : route.abort();
  });
  await mockWidget(context);
  const page = await context.newPage();
  await page.goto(`${baseUrl}/contact?inquiry=report-a-bug&tool=word-counter`, {
    waitUntil: "networkidle",
  });
  if ((await page.locator("#contact-inquiry").inputValue()) !== "report-a-bug")
    throw new Error("Valid inquiry preset was not applied");
  if ((await page.locator("#contact-tool").inputValue()) !== "word-counter")
    throw new Error("Valid tool preset was not applied");

  await page.locator("#contact-message").fill("A short test message.");
  if (!(await page.locator("#contact-count").textContent())?.startsWith("21 /"))
    throw new Error("Character count did not update");
  await page.getByRole("button", { name: "Send Message" }).click();
  if ((await page.locator("[aria-invalid=true]").count()) !== 3)
    throw new Error("Required validation errors were not exposed");

  await page.locator("#contact-name").fill("QA User");
  await page.locator("#contact-email").fill("qa@example.com");
  await page.locator("#contact-subject").fill("Bug report");
  await page.locator('[data-action="contact"]').waitFor({ state: "attached" });
  let attempts = 0;
  let release;
  const firstResponse = new Promise((resolve) => {
    release = resolve;
  });
  await context.route(endpoint, async (route) => {
    const headers = {
      "access-control-allow-origin": new URL(baseUrl).origin,
      "access-control-allow-methods": "POST",
      "access-control-allow-headers": "Content-Type",
    };
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers });
      return;
    }
    attempts++;
    const payload = route.request().postDataJSON();
    if (payload.token !== "test-token" || payload.tool !== "word-counter")
      throw new Error("Missing submission token or selected tool");
    if (attempts === 1) await firstResponse;
    await route.fulfill({
      status: attempts === 1 ? 503 : 200,
      headers,
      json: { code: attempts === 1 ? "unavailable" : "accepted" },
    });
  });
  await page.getByRole("button", { name: "Send Message" }).click();
  try {
    const sending = page.getByRole("button", { name: "Sending…" });
    await sending.waitFor();
    if (!(await sending.isDisabled()))
      throw new Error("Pending submit was enabled");
    await page.locator("form").dispatchEvent("submit");
  } finally {
    release();
  }
  await page
    .getByRole("alert")
    .getByText("We could not confirm", { exact: false })
    .waitFor();
  if (
    attempts !== 1 ||
    (await page.locator("#contact-name").inputValue()) !== "QA User"
  )
    throw new Error("Duplicate request sent or fields cleared after failure");
  await page.locator('[data-action="contact"]').waitFor({ state: "attached" });
  await page.getByRole("button", { name: "Send Message" }).click();
  await page
    .getByRole("status")
    .getByText("accepted for sending", { exact: false })
    .waitFor();
  const colocated = await page
    .locator("form [role=status]")
    .evaluate(
      (status) =>
        status.previousElementSibling?.matches("button[type=submit]") &&
        !status.closest('[aria-busy="true"]'),
    );
  if (!colocated)
    throw new Error("Success was outside the submit area or busy");
  if (
    attempts !== 2 ||
    (await page.locator("#contact-name").inputValue()) !== ""
  )
    throw new Error("Success did not clear form");

  await page.getByRole("button", { name: "Toggle dark mode" }).click();
  await page.waitForFunction(() =>
    document.documentElement.classList.contains("dark"),
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: "qa/contact/desktop-dark.png",
    fullPage: true,
  });

  const axe = await new AxeBuilder({ page }).analyze();
  if (axe.violations.length)
    throw new Error(
      `Accessibility violations:\n${axe.violations.map((item) => `${item.id}: ${item.help}`).join("\n")}`,
    );
  console.log(
    "Contact QA passed: responsive overflow, presets, conditional tools, validation, character count, simulated failure, duplicate prevention and simulated acceptance and axe audit.",
  );
  await context.close();
} finally {
  await browser.close();
}
