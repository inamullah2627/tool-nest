import assert from "node:assert/strict";
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";

const base = process.env.QA_BASE_URL ?? "http://127.0.0.1:3100";
const apex = "https://spiffytool.com";
const key = "spiffytool:analytics-consent";
const enabled = process.env.QA_ANALYTICS_ENABLED === "true";
const canary = "private-canary@example.test";
const browser = await chromium.launch({
  channel: process.env.QA_BROWSER_CHANNEL,
});

async function seedAcceptance(context) {
  const decidedAt = Date.UTC(
    new Date().getUTCFullYear(),
    new Date().getUTCMonth(),
    1,
  );
  const expiry = new Date(decidedAt);
  expiry.setUTCMonth(expiry.getUTCMonth() + 6);
  await context.addInitScript(
    ({ key, value }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, value);
    },
    {
      key,
      value: JSON.stringify({
        version: 2,
        decision: "accepted",
        decidedAt,
        expiresAt: +expiry,
      }),
    },
  );
}

async function scenario(origin = apex, waitForScript) {
  const context = await browser.newContext({
    serviceWorkers: "block",
    viewport: { width: 390, height: 844 },
  });
  const requests = [];
  const events = [];
  await context.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === origin) {
      const upstream = await fetch(base + url.pathname + url.search, {
        headers: request.headers(),
      });
      let body = Buffer.from(await upstream.arrayBuffer());
      if (
        enabled &&
        /javascript|text|json/.test(upstream.headers.get("content-type"))
      ) {
        assert(!body.includes("G-HMPYSCWGQ2"));
        body = Buffer.from(
          body
            .toString()
            .replaceAll("qa-no-ga-stream", "G-73RWCB1KET")
            .replaceAll(
              "https://analytics.invalid/gtag/js",
              "https://www.googletagmanager.com/gtag/js",
            ),
        );
      }
      try {
        await route.fulfill({
          status: upstream.status,
          headers: Object.fromEntries(upstream.headers),
          body,
        });
      } catch (error) {
        if (!/closed|disposed/i.test(error.message)) throw error;
      }
    } else if (url.hostname === "www.googletagmanager.com") {
      assert.equal(
        url.href,
        "https://www.googletagmanager.com/gtag/js?id=G-73RWCB1KET",
      );
      requests.push({ url: url.href, referrer: request.headers().referer });
      await waitForScript?.();
      await route.fulfill({
        contentType: "application/javascript",
        body: `
          const layer = window.dataLayer;
          const push = layer.push.bind(layer);
          layer.push = function (args) {
            if (args[0] === 'event' && !window['ga-disable-G-73RWCB1KET']) {
              fetch('https://www.google-analytics.com/mock-collect', {
                method: 'POST', body: JSON.stringify(Array.from(args)),
                referrerPolicy: 'strict-origin'
              });
            }
            return push(args);
          };
        `,
      });
    } else if (url.hostname === "www.google-analytics.com") {
      assert.equal(url.pathname, "/mock-collect");
      events.push({
        url: url.href,
        body: request.postData(),
        referrer: request.headers().referer,
      });
      await route.fulfill({
        status: 204,
        headers: { "access-control-allow-origin": origin },
      });
    } else {
      // Keep this QA offline, including Turnstile and the contact submission API.
      assert(
        [
          "challenges.cloudflare.com",
          "spiffytool-contact.inamassar26.workers.dev",
        ].includes(url.hostname),
        url.href,
      );
      await route.abort();
    }
  });
  return { context, page: await context.newPage(), requests, events };
}

const allow = (page) => page.getByRole("button", { name: "Allow analytics" });
const preferences = (page) =>
  page.getByRole("button", { name: "Privacy Preferences" }).first();
const views = (events) =>
  events.map(({ body }) => JSON.parse(body)[2].page_location);
async function waitForViews(page, events, expected) {
  for (
    let attempt = 0;
    attempt < 100 && events.length < expected.length;
    attempt++
  ) {
    await page.waitForTimeout(40);
  }
  assert.deepEqual(views(events), expected);
}

try {
  for (const origin of [
    "http://localhost:3100",
    "https://spiffytool.pages.dev",
    "https://branch.spiffytool.pages.dev",
    "https://abc123.spiffytool.pages.dev",
    "https://www.spiffytool.com",
    ...(!enabled ? [apex] : []),
  ]) {
    console.log(`Checking ineligible origin: ${origin}`);
    const run = await scenario(origin);
    await seedAcceptance(run.context);
    await run.page.goto(origin, { waitUntil: "networkidle" });
    assert.equal(await allow(run.page).count(), 0);
    assert.equal(await preferences(run.page).count(), 0);
    assert.equal(run.requests.length + run.events.length, 0);
    await run.context.close();
  }

  if (enabled) {
    console.log("Checking acceptance, SPA views, and cross-tab withdrawal");
    const { context, page, requests, events } = await scenario();
    await page.goto(`${apex}/?q=${encodeURIComponent(canary)}`, {
      referer: `https://www.google.com/search?q=${encodeURIComponent(canary)}`,
      waitUntil: "networkidle",
    });
    await allow(page).waitFor();
    assert.equal(requests.length + events.length, 0);
    await page.getByRole("button", { name: "Reject analytics" }).click();
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(await allow(page).count(), 0);
    assert.equal(requests.length + events.length, 0);

    await preferences(page).focus();
    await page.keyboard.press("Enter");
    const banner = page.getByRole("region", { name: "Your privacy choices" });
    await banner.waitFor();
    assert.equal(
      await banner.evaluate((element) => element === document.activeElement),
      true,
    );
    await page.keyboard.press("Escape");
    assert.equal(
      await preferences(page).evaluate(
        (element) => element === document.activeElement,
      ),
      true,
    );
    await preferences(page).click();

    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: width === 320 ? 450 : 844 });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
      );
    }
    await page.emulateMedia({ colorScheme: "dark" });
    await page.waitForFunction(() =>
      document.documentElement.classList.contains("dark"),
    );
    assert.deepEqual(
      (
        await new AxeBuilder({ page }).include(".analytics-banner").analyze()
      ).violations.map(({ id }) => id),
      [],
    );

    await allow(page).click();
    await waitForViews(page, events, [apex + "/"]);
    assert.equal(requests.length, 1);
    const commands = await page.evaluate(() =>
      window.dataLayer.map((entry) => Array.from(entry)),
    );
    assert.equal(commands[0][2].analytics_storage, "denied");
    assert.equal(commands[2][2].analytics_storage, "granted");
    assert.equal(commands[2][2].ad_storage, "denied");
    assert.equal(commands[2][2].ad_user_data, "denied");
    assert.equal(commands[2][2].ad_personalization, "denied");
    const config = commands.find(([command]) => command === "config")[2];
    assert.equal(commands[1][0], "set");
    const cookieSettings = {
      cookie_prefix: "spiffytool_analytics",
      cookie_domain: "none",
      cookie_path: "/",
      cookie_expires: 15_552_000,
      cookie_update: false,
      cookie_flags: "Secure;SameSite=Lax",
    };
    for (const [name, value] of Object.entries(cookieSettings)) {
      assert.equal(commands[1][1][name], value);
      assert.equal(config[name], value);
    }
    assert.equal(config.send_page_view, false);
    assert.equal(config.cookie_update, false);

    await page.evaluate(
      (value) =>
        history.replaceState(
          null,
          "",
          `/?q=${encodeURIComponent(value)}#${encodeURIComponent(value)}`,
        ),
      canary,
    );
    await page.waitForTimeout(300);
    assert.equal(events.length, 1);
    await page.locator('footer a[href="/tools"]').first().click();
    await waitForViews(page, events, [apex + "/", apex + "/tools"]);
    await page.goBack();
    await waitForViews(page, events, [apex + "/", apex + "/tools", apex + "/"]);
    await page.goForward();
    await waitForViews(page, events, [
      apex + "/",
      apex + "/tools",
      apex + "/",
      apex + "/tools",
    ]);
    assert.equal(requests.length, 1);

    const tab = await context.newPage();
    await tab.goto(apex + "/tools", { waitUntil: "networkidle" });
    await waitForViews(tab, events, [
      apex + "/",
      apex + "/tools",
      apex + "/",
      apex + "/tools",
      apex + "/tools",
    ]);
    await context.addCookies([
      {
        name: "spiffytool_analytics_ga",
        value: "stub",
        url: apex,
        secure: true,
      },
      {
        name: "spiffytool_analytics_ga_73RWCB1KET",
        value: "stub",
        url: apex,
        secure: true,
      },
      { name: "unrelated", value: "stub", url: apex, secure: true },
    ]);
    await preferences(tab).click();
    await tab
      .getByRole("button", { name: "Withdraw analytics consent" })
      .click();
    await page.waitForFunction(
      () => window["ga-disable-G-73RWCB1KET"] === true,
    );
    assert.deepEqual(
      (await context.cookies()).map(({ name }) => name),
      ["unrelated"],
    );
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(requests.length, 2);
    assert.equal(events.length, 5);
    assert.equal(
      JSON.stringify({ requests, events }).includes("private-canary"),
      false,
    );
    assert.equal(
      requests.every(({ referrer }) => !referrer),
      true,
    );
    await context.close();

    for (const path of [
      "/contact",
      "/search",
      "/private-canary@example.test",
    ]) {
      const isolated = await scenario();
      await seedAcceptance(isolated.context);
      await isolated.page.goto(apex + path + "?q=private-canary", {
        waitUntil: "networkidle",
      });
      assert.equal(isolated.requests.length + isolated.events.length, 0);
      await isolated.context.close();
    }

    console.log("Checking sensitive-route and input canaries");
    const sensitive = await scenario();
    await seedAcceptance(sensitive.context);
    await sensitive.page.goto(apex + "/tools/word-counter?q=private-canary", {
      referer: "https://www.google.com/search?q=private-canary",
      waitUntil: "networkidle",
    });
    await waitForViews(sensitive.page, sensitive.events, [
      apex + "/tools/word-counter",
    ]);
    assert.equal(
      JSON.parse(sensitive.events[0].body)[2].page_referrer,
      "https://www.google.com/",
    );
    await sensitive.page
      .getByRole("textbox", { name: "Text to analyze" })
      .fill(canary);
    await sensitive.page.goto(
      apex + "/tools/image-compressor?filename=private-canary.png",
      {
        waitUntil: "networkidle",
      },
    );
    await sensitive.page
      .locator("input[type=file]")
      .first()
      .setInputFiles({
        name: "private-canary.png",
        mimeType: "image/png",
        buffer: Buffer.from("Synthetic invalid image"),
      });
    await waitForViews(sensitive.page, sensitive.events, [
      apex + "/tools/word-counter",
      apex + "/tools/image-compressor",
    ]);
    await sensitive.page.locator('footer a[href="/contact"]').first().click();
    await sensitive.page.locator("#contact-name").fill("private-canary");
    await sensitive.page.locator("#contact-email").fill(canary);
    await sensitive.page.waitForFunction(
      () => window["ga-disable-G-73RWCB1KET"] === true,
    );
    assert.equal(
      JSON.stringify(sensitive.events).includes("private-canary"),
      false,
    );
    assert.equal(sensitive.events.length, 2);
    await sensitive.context.close();

    console.log("Checking withdrawal during tag loading");
    let releaseTag;
    const delayedTag = new Promise((resolve) => {
      releaseTag = resolve;
    });
    const delayed = await scenario(apex, () => delayedTag);
    await delayed.page.goto(apex, { waitUntil: "networkidle" });
    await allow(delayed.page).click();
    for (let attempt = 0; attempt < 100 && !delayed.requests.length; attempt++)
      await delayed.page.waitForTimeout(40);
    assert.equal(delayed.requests.length, 1);
    try {
      await preferences(delayed.page).click();
      await delayed.page
        .getByRole("button", { name: "Withdraw analytics consent" })
        .click();
      assert.equal(
        await delayed.page.evaluate(() => window["ga-disable-G-73RWCB1KET"]),
        true,
      );
    } finally {
      releaseTag();
    }
    await delayed.page.waitForLoadState("networkidle");
    assert.equal(delayed.events.length, 0);
    const pendingCommands = await delayed.page.evaluate(() =>
      window.dataLayer.map((entry) => Array.from(entry)),
    );
    assert.deepEqual(
      pendingCommands.map(([name]) => name),
      ["consent", "set"],
    );
    assert.equal(pendingCommands[0][2].analytics_storage, "denied");
    assert.equal(pendingCommands[1][1].send_page_view, false);
    await delayed.context.close();

    console.log(
      "Checking active deadlines, delayed restoration and stale cookies",
    );
    for (const boundary of [
      "background",
      ...(process.env.QA_NATIVE_FREEZE === "true" ? ["frozen"] : []),
      "deadline",
      "focus",
      "visibilitychange",
      "reload",
    ]) {
      const run = await scenario();
      const { page, context, requests, events } = run;
      const path = apex + "/tools/word-counter";
      const expiresAt = Date.UTC(2027, 1, 28, 12);
      const record = {
        version: 2,
        decision: "accepted",
        decidedAt: Date.UTC(2026, 7, 31, 12),
        expiresAt,
      };
      await context.addInitScript(
        ({ key, record }) => {
          if (!localStorage.getItem(key))
            localStorage.setItem(key, JSON.stringify(record));
          window.qaNow =
            record.expiresAt - (sessionStorage.expired ? 0 : 60000);
          Date.now = () => window.qaNow;
        },
        { key, record },
      );
      await page.goto(path, { waitUntil: "networkidle" });
      await waitForViews(page, events, [path]);
      const input = page.getByRole("textbox", { name: "Text to analyze" });
      await input.fill(canary);
      await preferences(page).click();
      await page.keyboard.press("Escape");
      assert.deepEqual(
        await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key),
        record,
      );
      const tab = await context.newPage();
      await tab.goto(apex, { waitUntil: "networkidle" });
      await waitForViews(page, events, [path, apex + "/"]);
      await context.addCookies(
        [
          "_ga",
          "_ga_73RWCB1KET",
          "spiffytool_analytics_ga",
          "spiffytool_analytics_ga_73RWCB1KET",
          "_ga_OTHER",
          "preference",
        ].map((name, i) => ({
          name,
          value: "stub",
          domain: i % 2 ? ".spiffytool.com" : "spiffytool.com",
          path: "/",
          secure: true,
        })),
      );
      await tab.evaluate((t) => {
        window.qaNow = t;
      }, expiresAt);
      if (boundary === "background") {
        await page.evaluate((end) => {
          Object.defineProperty(document, "visibilityState", {
            configurable: true,
            value: "hidden",
          });
          document.dispatchEvent(new Event("visibilitychange"));
          window.qaNow = end;
        }, expiresAt);
        await tab.bringToFront();
        await page.waitForTimeout(300);
        assert.equal(await allow(page).count(), 0);
        await page.evaluate(() => {
          Object.defineProperty(document, "visibilityState", {
            configurable: true,
            value: "visible",
          });
          document.dispatchEvent(new Event("visibilitychange"));
        });
        await page.bringToFront();
      } else if (boundary === "frozen") {
        const session = await context.newCDPSession(page);
        await session.send("Emulation.setFocusEmulationEnabled", {
          enabled: false,
        });
        await page.evaluate((end) => {
          const deadline = performance.now() + 1000;
          Date.now = () => Math.floor(end + performance.now() - deadline);
          window.dispatchEvent(new Event("focus"));
          document.addEventListener("freeze", () => {
            window.frozeBeforeExpiry = Date.now() < end;
          });
        }, expiresAt);
        await session.send("Page.setWebLifecycleState", { state: "frozen" });
        await new Promise((resolve) => setTimeout(resolve, 1500));
        await session.send("Page.setWebLifecycleState", { state: "active" });
        await page.bringToFront();
        assert.equal(await page.evaluate(() => window.frozeBeforeExpiry), true);
        await page.evaluate((t) => {
          Date.now = () => t;
        }, expiresAt);
      } else if (boundary === "reload") {
        await page.evaluate(() => {
          sessionStorage.expired = "yes";
        });
        await page.reload({ waitUntil: "networkidle" });
      } else {
        await page.evaluate(
          ({ boundary, expiresAt }) => {
            if (boundary === "deadline") {
              window.qaNow = expiresAt - 200;
              window.dispatchEvent(new Event("focus"));
            }
            window.qaNow = expiresAt;
            if (boundary === "focus") window.dispatchEvent(new Event("focus"));
            if (boundary === "visibilitychange")
              document.dispatchEvent(new Event("visibilitychange"));
          },
          { boundary, expiresAt },
        );
        assert.equal(await input.inputValue(), canary);
      }
      await allow(page).waitFor({ timeout: 5000 });
      await allow(tab).waitFor({ timeout: 5000 });
      assert.deepEqual((await context.cookies()).map((c) => c.name).sort(), [
        "_ga_OTHER",
        "preference",
      ]);
      assert.equal(requests.length, 2);
      assert.equal(events.length, 2);
      if (boundary !== "reload") {
        assert.equal(await input.inputValue(), canary);
        await page.evaluate(() => {
          sessionStorage.expired = 1;
        });
        await allow(page).click();
        assert.equal(await input.inputValue(), canary);
        assert.equal(
          await page.evaluate(
            (k) => JSON.parse(localStorage.getItem(k)).decidedAt,
            key,
          ),
          expiresAt,
        );
        await page.reload({ waitUntil: "networkidle" });
        await waitForViews(page, events, [path, apex + "/", path]);
      }
      await context.close();
    }
    for (const value of [null, "{bad", "rejected", "withdrawn"]) {
      const run = await scenario();
      await run.context.addCookies([
        { name: "spiffytool_analytics_ga", value: "stub", url: apex },
      ]);
      if (value)
        await run.context.addInitScript(
          ({ value, key }) => {
            const d = new Date();
            d.setUTCDate(1);
            const decidedAt = +d;
            d.setUTCMonth(d.getUTCMonth() + 6);
            localStorage.setItem(
              key,
              value === "{bad"
                ? value
                : JSON.stringify({
                    version: 2,
                    decision: value,
                    decidedAt,
                    expiresAt: +d,
                  }),
            );
          },
          { value, key },
        );
      await run.page.goto(apex, { waitUntil: "networkidle" });
      assert.equal((await run.context.cookies()).length, 0);
      assert.equal(run.requests.length + run.events.length, 0);
      await run.context.close();
    }

    const blocked = await scenario();
    await blocked.context.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new Error("blocked");
        },
      });
    });
    await blocked.page.goto(apex, { waitUntil: "networkidle" });
    await allow(blocked.page).click();
    await blocked.page
      .getByText("Your browser could not save your choice.")
      .waitFor();
    assert.equal(blocked.requests.length + blocked.events.length, 0);
    await blocked.context.close();
  }
  console.log(
    `Analytics browser QA passed (${enabled ? "intercepted tag" : "disabled build"}).`,
  );
} finally {
  await browser.close();
}
