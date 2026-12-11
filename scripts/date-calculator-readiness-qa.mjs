import assert from "node:assert/strict";
import { chromium, errors } from "playwright";

const baseUrl = process.env.QA_BASE_URL ?? "http://127.0.0.1:3104";
const scenario = process.env.QA_SCENARIO ?? "";
const url = new URL("/tools/date-difference-calculator", baseUrl).href;
const browser = await chromium.launch({
  channel: process.env.QA_BROWSER_CHANNEL || undefined,
});
const startDate = "2024-02-28";
const endDate = "2024-03-01";
const serverDate = new Intl.DateTimeFormat("sv-SE").format(new Date());
const fixedTime = new Date(serverDate + "T14:00:00Z");
const timeout = 45_000;
let failures = 0;
let crossedDateBoundary = false;

function fields(page) {
  return [page.locator("#difference-start"), page.locator("#difference-end")];
}

function workspace(page) {
  return page.locator("[data-calculator-ready]");
}

function calculate(page) {
  return page.getByRole("button", {
    name: "Calculate Difference",
    exact: true,
  });
}

function result(page) {
  return workspace(page).locator(".calculator-primary > b");
}

const readDates = async (page) =>
  Promise.all(fields(page).map((input) => input.inputValue()));

async function navigate(page) {
  const response = await page.goto(url, { waitUntil: "commit", timeout });
  assert.equal(response?.status(), 200);
  await workspace(page).waitFor({ state: "visible", timeout });
}

async function inputState(page) {
  return workspace(page).evaluate((element) => ({
    ready: element.dataset.calculatorReady,
    disabled: [...element.querySelectorAll("input, button, select")].every(
      (control) => control.matches(":disabled"),
    ),
    preparing: element.querySelector(
      '[role="status"] .calculator-loading-title',
    )?.textContent,
    result: element.querySelector(".calculator-primary > b")?.textContent,
  }));
}

function assertProtected(state) {
  assert.deepEqual(state, {
    ready: "false",
    disabled: true,
    preparing: "Preparing calculator...",
    result: undefined,
  });
}

async function attemptEarlyInput(page) {
  const [start] = fields(page);
  await start.focus();
  assert.equal(
    await start.evaluate((input) => document.activeElement === input),
    false,
  );
  await page.keyboard.press("2");
  await calculate(page).focus();
  assert.equal(
    await calculate(page).evaluate(
      (button) => document.activeElement === button,
    ),
    false,
  );
  await page.keyboard.press("Space");
  await page.keyboard.press("Tab");
  assert.equal(
    await workspace(page).evaluate(
      (element) => !element.contains(document.activeElement),
    ),
    true,
  );
  assert.deepEqual(await readDates(page), ["", ""]);
  assertProtected(await inputState(page));
}

async function waitForReady(page) {
  await page.locator('[data-calculator-ready="true"]').waitFor({ timeout });
  const today = await page.evaluate(() =>
    new Intl.DateTimeFormat("sv-SE").format(new Date()),
  );
  assert.deepEqual(await readDates(page), [today, today]);
  assert.equal(await calculate(page).isEnabled(), true);
  assert.equal(
    await workspace(page).getByText("Preparing calculator...").count(),
    0,
  );
  return today;
}

async function enterNativeDate(page, field, value) {
  const [year, month, day] = value.split("-");
  await field.click({ position: { x: 10, y: 15 } });
  for (const key of month + day + year) await page.keyboard.press(key);
  for (let segment = 0; segment < 5; segment++) {
    if (!(await field.evaluate((input) => document.activeElement === input)))
      break;
    await page.keyboard.press("Tab");
  }
  assert.equal(
    await field.evaluate((input) => document.activeElement === input),
    false,
  );
  assert.equal(await field.inputValue(), value);
}

async function assertResult(page, expected) {
  await result(page).filter({ hasText: expected }).waitFor({ timeout });
  assert.equal(await result(page).innerText(), expected);
}

async function firstCalculation(page, native = false) {
  const [start, end] = fields(page);
  if (native) {
    await enterNativeDate(page, start, startDate);
    await enterNativeDate(page, end, endDate);
  } else {
    await start.fill(startDate);
    await end.fill(endDate);
  }
  assert.deepEqual(await readDates(page), [startDate, endDate]);
  const inclusive = page.getByRole("switch", { name: /Include End Date/ });
  assert.equal(await inclusive.getAttribute("aria-checked"), "false");
  assert.equal(await result(page).count(), 0);
  if (native) {
    await calculate(page).focus();
    await page.keyboard.press("Enter");
  } else {
    await calculate(page).click();
  }
  await assertResult(page, "2 Days");
  assert.deepEqual(await readDates(page), [startDate, endDate]);
}

async function run(label, attempts, exercise, contextOptions = {}) {
  if (!label.startsWith(scenario)) return;
  const totals = { attempts, passed: 0, failed: 0, timeouts: 0 };
  for (let i = 0; i < attempts; i++) {
    const context = await browser.newContext({
      locale: "en-US",
      viewport: { width: 1366, height: 1000 },
      ...contextOptions,
    });
    try {
      const page = await context.newPage();
      page.setDefaultTimeout(timeout);
      const hydrationErrors = [];
      const capture = (message) => {
        if (
          /hydrat|server rendered|Minified React error #(418|423|425)/i.test(
            message,
          )
        )
          hydrationErrors.push(message);
      };
      page.on("pageerror", (error) => capture(error.message));
      page.on("console", (message) => {
        if (["error", "warning"].includes(message.type()))
          capture(message.text());
      });
      await exercise(page, context);
      assert.deepEqual(hydrationErrors, []);
      totals.passed++;
    } catch (error) {
      if (error instanceof errors.TimeoutError) totals.timeouts++;
      else totals.failed++;
      failures++;
      console.error(label, i + 1, error);
    } finally {
      await context.close();
    }
  }
  console.log(label, JSON.stringify(totals));
}

async function immediate(page) {
  await navigate(page);
  const state = await inputState(page);
  if (state.ready === "false") assertProtected(state);
  const earlyInteraction = await workspace(page).evaluate((element) => {
    if (element.dataset.calculatorReady === "true") return null;
    const input = element.querySelector("#difference-start");
    const button = element.querySelector(".calculator-actions .pr");
    input.focus();
    const focusedInput = document.activeElement === input;
    button.click();
    return {
      focusedInput,
      value: input.value,
      result: Boolean(element.querySelector(".calculator-primary > b")),
    };
  });
  if (earlyInteraction)
    assert.deepEqual(earlyInteraction, {
      focusedInput: false,
      value: "",
      result: false,
    });
  await waitForReady(page);
  await firstCalculation(page);
}

async function throttle(page, context, { cpu, network }) {
  const session = await context.newCDPSession(page);
  await session.send("Network.enable");
  await session.send("Network.setCacheDisabled", { cacheDisabled: true });
  if (cpu) await session.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  if (network)
    await session.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 350,
      downloadThroughput: 150 * 1024,
      uploadThroughput: 75 * 1024,
    });
  await immediate(page);
}

async function calculationRegressions(page) {
  await navigate(page);
  const today = await waitForReady(page);
  const inclusive = page.getByRole("switch", { name: /Include End Date/ });
  const [start, end] = fields(page);

  for (const [from, to, include, expected] of [
    [startDate, endDate, false, "2 Days"],
    ["2025-01-01", "2025-01-11", false, "10 Days"],
    ["2025-01-01", "2025-01-11", true, "11 Days"],
    ["2025-01-01", "2025-01-01", false, "0 Days"],
    ["2025-01-01", "2025-01-01", true, "1 Day"],
    ["2025-01-11", "2025-01-01", false, "10 Days"],
  ]) {
    await start.fill(from);
    await end.fill(to);
    if ((await inclusive.getAttribute("aria-checked")) !== String(include))
      await inclusive.click();
    await calculate(page).click();
    await assertResult(page, expected);
  }
  assert.equal(
    await workspace(page)
      .getByText("End date is before start date")
      .isVisible(),
    true,
  );
  await workspace(page).getByRole("button", { name: "Copy Result" }).click();
  await workspace(page).getByText("Result copied.", { exact: true }).waitFor();
  assert.match(
    await page.evaluate(() => navigator.clipboard.readText()),
    /^Total Days: 10$/im,
  );

  await end.fill("2025-02-29");
  assert.equal(await end.inputValue(), "");
  assert.equal(await end.getAttribute("aria-invalid"), "true");
  assert.equal(await result(page).count(), 0);
  await calculate(page).click();
  await workspace(page).getByText("End date: Choose a date.").waitFor();
  await end.fill("2025-01-12");
  await calculate(page).click();
  await assertResult(page, "1 Day");
  await start.fill("");
  await calculate(page).click();
  await workspace(page).getByText("Start date: Choose a date.").waitFor();
  await workspace(page)
    .getByRole("button", { name: "Use today for Start Date" })
    .click();
  assert.equal(await start.inputValue(), today);
  await workspace(page)
    .getByRole("button", { name: "Reset", exact: true })
    .click();
  assert.deepEqual(await readDates(page), [today, today]);
  assert.equal(await inclusive.getAttribute("aria-checked"), "false");
  await assertResult(page, "0 Days");

  const dateTab = page.getByRole("tab", {
    name: "Date Difference",
    exact: true,
  });
  const arithmeticTab = page.getByRole("tab", { name: "Add / Subtract Dates" });
  await dateTab.focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await arithmeticTab.getAttribute("aria-selected"), "true");
  await page.waitForFunction(
    () => document.activeElement?.id === "calculator-tab-arithmetic",
  );
  const starting = page.getByLabel("Starting Date", { exact: true });
  assert.equal(await starting.inputValue(), today);
  await starting.fill("2025-01-31");
  await page.getByLabel("Months", { exact: true }).fill("1");
  await page
    .getByRole("button", { name: "Calculate Date", exact: true })
    .click();
  await assertResult(page, "February 28, 2025");

  await page.getByRole("tab", { name: "Business Days", exact: true }).click();
  const businessStart = page.getByLabel("Start Date", { exact: true });
  const businessEnd = page.getByLabel("End Date", { exact: true });
  assert.deepEqual(
    [await businessStart.inputValue(), await businessEnd.inputValue()],
    [today, today],
  );
  await businessStart.fill("2025-07-03");
  await businessEnd.fill("2025-07-07");
  await inclusive.click();
  await page.getByRole("button", { name: /Exclude Holidays/ }).click();
  await page.getByLabel("Holiday date").fill("2025-07-04");
  await page.getByRole("button", { name: "Add Holiday" }).click();
  await page
    .getByRole("button", { name: "Calculate Business Days", exact: true })
    .click();
  await assertResult(page, "2 Business Days");
  await dateTab.click();
  assert.deepEqual(await readDates(page), [today, today]);
}

try {
  console.log("CALC-06", url, browser.version());
  await run(
    "A initial server HTML",
    1,
    async (page) => {
      await navigate(page);
      assertProtected(await inputState(page));
      assert.equal(await calculate(page).getAttribute("disabled"), "");
      await attemptEarlyInput(page);
    },
    { javaScriptEnabled: false },
  );

  await run("B delayed scripts", 5, async (page) => {
    let releaseScripts;
    const scriptsReady = new Promise((resolve) => {
      releaseScripts = resolve;
    });
    let heldRequests = 0;
    await page.route("**/_next/static/**/*.js*", async (route) => {
      heldRequests++;
      await scriptsReady;
      await route.continue();
    });
    try {
      await navigate(page);
      assertProtected(await inputState(page));
      await attemptEarlyInput(page);
      assert.ok(
        heldRequests > 0,
        "Expected at least one app script to be held",
      );
    } finally {
      releaseScripts();
    }
    await waitForReady(page);
    await firstCalculation(page, true);
  });

  await run("C immediate interaction", 10, immediate);
  await run("D native keyboard and recalculation", 5, async (page) => {
    await navigate(page);
    await waitForReady(page);
    await firstCalculation(page, true);
    await enterNativeDate(page, fields(page)[1], "2024-03-02");
    await workspace(page)
      .getByRole("heading", { name: "Inputs changed" })
      .waitFor();
    assert.equal(await result(page).count(), 0);
    await calculate(page).focus();
    await page.keyboard.press("Enter");
    await assertResult(page, "3 Days");
  });

  for (const [label, options] of [
    ["E CPU 6x", { cpu: true }],
    ["E network", { network: true }],
    ["E cold cache", {}],
    ["E combined CPU and network", { cpu: true, network: true }],
  ])
    await run(label, 3, (page, context) => throttle(page, context, options));

  for (const timezoneId of [
    "Asia/Karachi",
    "Pacific/Kiritimati",
    "America/Los_Angeles",
  ]) {
    await run(
      "F " + timezoneId,
      1,
      async (page) => {
        await page.clock.setFixedTime(fixedTime);
        await navigate(page);
        const expected = new Intl.DateTimeFormat("sv-SE", {
          timeZone: timezoneId,
        }).format(fixedTime);
        const initialized = await waitForReady(page);
        assert.equal(initialized, expected);
        const arithmeticTab = page.getByRole("tab", {
          name: "Add / Subtract Dates",
        });
        await arithmeticTab.click();
        assert.equal(
          await page.getByLabel("Starting Date", { exact: true }).inputValue(),
          expected,
        );
        await page
          .getByRole("tab", { name: "Business Days", exact: true })
          .click();
        assert.equal(
          await page.getByLabel("Start Date", { exact: true }).inputValue(),
          expected,
        );
        assert.equal(
          await page.getByLabel("End Date", { exact: true }).inputValue(),
          expected,
        );
        await page
          .getByRole("tab", { name: "Date Difference", exact: true })
          .click();
        await firstCalculation(page);
        crossedDateBoundary ||= expected !== serverDate;
        console.log(
          "Calendar date",
          JSON.stringify({ serverDate, timezoneId, expected, initialized }),
        );
      },
      { timezoneId },
    );
  }
  if (!scenario || scenario === "F")
    assert.ok(
      crossedDateBoundary,
      "No browser clock crossed the local server calendar date",
    );

  await run(
    "Calculation and interaction regressions",
    1,
    calculationRegressions,
    {
      permissions: ["clipboard-read", "clipboard-write"],
    },
  );
} finally {
  await browser.close();
}

if (failures) process.exitCode = 1;
