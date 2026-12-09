import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { PDFDocument, degrees } from "pdf-lib";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const base = process.env.QA_BASE_URL || "http://localhost:3000";
const url = new URL("/tools/pdf-merger", base).href;
const browser = await launchBrowser();
try {
  await run();
} finally {
  await browser.close();
}

async function launchBrowser() {
  const channel = process.env.QA_BROWSER_CHANNEL;
  const executablePath = process.env.QA_BROWSER_EXECUTABLE;
  if (channel || executablePath)
    return chromium.launch({ channel, executablePath });
  try {
    return await chromium.launch();
  } catch (error) {
    if (!String(error).includes("Executable doesn't exist")) throw error;
    console.warn(
      "Playwright's bundled Chromium is unavailable. Trying installed Edge and Chrome.",
    );
    for (const installed of ["msedge", "chrome"]) {
      try {
        return await chromium.launch({ channel: installed });
      } catch (fallback) {
        if (!String(fallback).includes("Executable doesn't exist"))
          throw fallback;
      }
    }
    throw error;
  }
}

async function fixture(label, count, { draw = true } = {}) {
  const pdf = await PDFDocument.create({ updateMetadata: false });
  for (let i = 1; i <= count; i++) {
    const p = pdf.addPage(i % 2 ? [420, 600] : [680, 360]);
    if (draw) p.drawText(label + i, { x: 40, y: 80 });
    if (i === 2) {
      p.setRotation(degrees(90));
      p.setCropBox(10, 15, 640, 320);
    }
  }
  return Buffer.from(await pdf.save({ addDefaultPage: false }));
}

async function reopen(bytes) {
  const loading = getDocument({
    data: Uint8Array.from(bytes),
    useSystemFonts: true,
    isEvalSupported: false,
  });
  try {
    const pdf = await loading.promise;
    const labels = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      labels.push(
        (await page.getTextContent()).items.map((item) => item.str).join(""),
      );
    }
    return labels.join(" ");
  } finally {
    await loading.destroy();
  }
}

async function run() {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const errors = [],
    violations = [],
    requests = [],
    workers = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("request", (request) =>
    requests.push([request.method(), request.url(), request.postData()]),
  );
  page.on("worker", (worker) => workers.push(worker.url()));
  page.on("dialog", (dialog) => dialog.accept());

  await page.addInitScript(() => {
    const fileRead = File.prototype.arrayBuffer;
    const nativeSize = Object.getOwnPropertyDescriptor(
      Blob.prototype,
      "size",
    ).get;
    const readBarriers = new Map();
    window.qaReads = readBarriers;
    window.qaActiveWorkers = 0;
    window.qaWorkerStarts = 0;
    window.qaLongTasks = [];
    if (PerformanceObserver.supportedEntryTypes.includes("longtask"))
      new PerformanceObserver((list) => {
        window.qaLongTasks.push(
          ...list.getEntries().map((entry) => Math.round(entry.duration)),
        );
      }).observe({ type: "longtask", buffered: true });
    Object.defineProperty(File.prototype, "size", {
      get() {
        const size = /^(?:held-)?size-(\d+)-/.exec(this.name);
        return size ? Number(size[1]) : nativeSize.call(this);
      },
    });
    File.prototype.arrayBuffer = async function () {
      if (this.name.startsWith("held-"))
        await new Promise((resolve) => readBarriers.set(this.name, resolve));
      return fileRead.call(this);
    };
    const BrowserWorker = window.Worker;
    window.Worker = class extends BrowserWorker {
      constructor(...args) {
        super(...args);
        window.qaWorkerStarts++;
        window.qaActiveWorkers++;
      }
      terminate() {
        window.qaActiveWorkers--;
        return super.terminate();
      }
    };
    // Run a controlled user action after serialization, before the promise can publish.
    const NativeBlob = window.Blob;
    window.Blob = class extends NativeBlob {
      constructor(parts, options) {
        super(parts, options);
        if (options?.type === "application/pdf" && window.qaBeforePublication) {
          const action = window.qaBeforePublication;
          window.qaBeforePublication = undefined;
          action();
        }
      }
    };
  });

  const A = await fixture("A", 5),
    B = await fixture("B", 6),
    C = await fixture("C", 2);
  const button = (name) => page.getByRole("button", { name, exact: true });
  const row = (i) => page.locator(".pdf-doc").nth(i);
  const waitRows = (n) =>
    page.waitForFunction(
      (n) => document.querySelectorAll(".pdf-doc").length === n,
      n,
    );
  const upload = (...files) =>
    page.locator(".pdf-dropzone input").setInputFiles(
      files.map(([name, buffer, mimeType]) => ({
        name,
        buffer,
        mimeType: mimeType || "application/pdf",
      })),
    );
  const readHeld = (name) =>
    page.waitForFunction((name) => window.qaReads.has(name), name);
  const release = (name) =>
    page.evaluate((name) => {
      const resume = window.qaReads.get(name);
      window.qaReads.delete(name);
      resume();
    }, name);
  const idle = () =>
    page.waitForFunction(
      () => !document.body.textContent.includes("Checking PDF files…"),
    );
  const names = () => page.locator(".pdf-doc-main strong").allTextContents();
  async function drop(name, bytes) {
    const transfer = await page.evaluateHandle(
      ({ name, base64 }) => {
        const data = new DataTransfer();
        data.items.add(
          new File(
            [
              Uint8Array.from(atob(base64), (character) =>
                character.charCodeAt(0),
              ),
            ],
            name,
            { type: "application/pdf" },
          ),
        );
        return data;
      },
      { name, base64: bytes.toString("base64") },
    );
    try {
      await page
        .locator(".pdf-dropzone")
        .dispatchEvent("drop", { dataTransfer: transfer });
    } finally {
      await transfer.dispose();
    }
  }
  const openRange = async (index, value) => {
    if (!(await row(index).locator(".pdf-page-select").count()))
      await row(index).getByTitle("Page selection").click();
    await row(index)
      .getByRole("button", { name: "Custom Page Range", exact: true })
      .click();
    await row(index).getByRole("textbox", { name: "Page range" }).fill(value);
  };
  const scan = async (label) => {
    const result = await new AxeBuilder({ page }).analyze();
    violations.push(
      ...result.violations.map((issue) => ({
        state: label,
        id: issue.id,
        targets: issue.nodes.map((node) => node.target),
        details: issue.nodes.map((node) => node.any.map((check) => check.data)),
      })),
    );
  };
  const result = () => page.getByRole("region", { name: "Merged PDF result" });
  async function merge(expected, { filename, rotation, title } = {}) {
    const start = performance.now();
    await button(
      (await result().count()) ? "Merge Again" : "Merge PDFs",
    ).click();
    await result().waitFor();
    const elapsed = performance.now() - start;
    const download = page.waitForEvent("download");
    await button("Download Merged PDF").click();
    const file = await download;
    const bytes = await readFile(await file.path());
    const pdf = await PDFDocument.load(bytes);
    assert.equal(await reopen(bytes), expected);
    assert.equal(pdf.getPageCount(), expected.split(" ").length);
    if (filename) assert.equal(file.suggestedFilename(), filename);
    if (rotation !== undefined)
      assert.equal(pdf.getPage(0).getRotation().angle, rotation);
    if (title) assert.equal(pdf.getTitle(), title);
    console.log(
      "Download",
      file.suggestedFilename(),
      bytes.length,
      "bytes",
      expected,
      Math.round(elapsed) + " ms click-to-ready",
    );
  }
  async function assertFits(width, height) {
    await page.setViewportSize({ width, height });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
  }

  const response = await page.goto(url);
  assert.equal(response.status(), 200);
  const html = await response.text();
  assert.match(html, /<h1[^>]*>Free Online PDF Merger<\/h1>/);
  assert.equal(await page.locator("h1").count(), 1);
  const seo = await page.evaluate(() => {
    const schema = [
      ...document.querySelectorAll('script[type="application/ld+json"]'),
    ].map((script) => JSON.parse(script.textContent));
    const faq = schema.find((data) => data["@type"] === "FAQPage");
    const visible = [...document.querySelectorAll(".pdf-faq details")].map(
      (item) => [
        item.querySelector("summary").textContent,
        item.querySelector("p").textContent,
      ],
    );
    return {
      title: document.title,
      description: document.querySelector('meta[name="description"]').content,
      canonical: document.querySelector('link[rel="canonical"]').href,
      og: document.querySelector('meta[property="og:url"]').content,
      twitter: document.querySelector('meta[name="twitter:description"]')
        .content,
      keywords: document.querySelector('meta[name="keywords"]')?.content,
      faq: faq.mainEntity.map((item) => [item.name, item.acceptedAnswer.text]),
      visible,
      schema: schema.map((item) => item["@type"]),
      links: [
        ...new Set(
          [...document.querySelectorAll('main a[href^="/"]')].map((link) =>
            link.getAttribute("href"),
          ),
        ),
      ],
      h2: [...document.querySelectorAll("main h2")].map(
        (element) => element.textContent,
      ),
      supportingWords: [...document.querySelectorAll(".pdf-education,.pdf-faq")]
        .map((e) =>
          [...e.querySelectorAll("h2,h3,p,li,summary")]
            .map((n) => n.textContent.trim())
            .join(" "),
        )
        .join(" ")
        .split(/\s+/).length,
      instructions: document
        .querySelector(".pdf-education ol")
        .innerText.trim()
        .split(/\s+/).length,
    };
  });
  assert.equal(
    seo.title,
    "Free PDF Merger – Combine PDF Files Online — SpiffyTool",
  );
  assert.equal(
    seo.description,
    "Merge PDF files online for free. Reorder documents, select specific pages, rotate pages and combine PDFs privately in your browser without uploading files.",
  );
  assert.equal(seo.twitter, seo.description);
  assert.equal(seo.og, seo.canonical);
  assert.equal(new URL(seo.canonical).pathname, "/tools/pdf-merger");
  assert.equal(seo.keywords, undefined);
  assert.deepEqual(seo.faq, seo.visible);
  assert.equal(seo.faq.length, 16);
  assert.deepEqual(seo.schema.sort(), [
    "BreadcrumbList",
    "FAQPage",
    "WebApplication",
  ]);
  for (const link of seo.links)
    assert.equal(
      (await context.request.get(new URL(link, base).href)).status(),
      200,
    );
  assert.match(
    await (await context.request.get(new URL("/robots.txt", base).href)).text(),
    /Allow: \//,
  );
  assert(
    (
      await (
        await context.request.get(new URL("/sitemap.xml", base).href)
      ).text()
    ).includes(seo.canonical),
  );
  console.log("SEO", { ...seo, visible: undefined, faq: seo.faq.length });
  console.log(
    "SHA-256",
    [A, B, C].map((bytes) => createHash("sha256").update(bytes).digest("hex")),
  );
  await scan("initial light");
  await upload(["A.pdf", A, "text/plain"], ["B.pdf", B]);
  await waitRows(2);
  await page.locator(".pdf-thumb canvas").first().waitFor();
  const opener = row(0).getByRole("button", { name: "Preview A.pdf" });
  await opener.click();
  const modal = page.getByRole("dialog", { name: "Preview A.pdf" });
  const canvas = modal.locator("canvas");
  await canvas.waitFor();
  const workerCount = await page.evaluate(() => window.qaWorkerStarts);
  const previewTimings = [];
  for (const [control, width] of [
    ["Next", 432],
    ["Zoom in", 540],
    ["Previous", 708],
    ["Zoom out", 567],
  ]) {
    const start = performance.now();
    await modal.getByRole("button", { name: control, exact: true }).click();
    await page.waitForFunction(
      (w) => document.querySelector(".pdf-modal canvas")?.width === w,
      width,
    );
    previewTimings.push([control, Math.round(performance.now() - start)]);
  }
  assert.equal(await page.evaluate(() => window.qaWorkerStarts), workerCount);
  console.log(
    "Preview navigation and zoom",
    previewTimings,
    "additional workers",
    0,
  );
  const close = modal.getByRole("button", { name: "Close preview" });
  assert.equal(
    await modal.evaluate((e) => e.contains(document.activeElement)),
    true,
  );
  await close.focus();
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press("Tab");
    assert.equal(
      await modal.evaluate((e) => e.contains(document.activeElement)),
      true,
    );
  }
  await scan("preview light");
  await page.keyboard.press("Escape");
  await modal.waitFor({ state: "hidden" });
  assert.equal(
    await opener.evaluate((e) => e === document.activeElement),
    true,
  );

  await row(0)
    .getByRole("button", { name: "Reorder A.pdf" })
    .press("Alt+ArrowDown");
  assert.deepEqual(await names(), ["B.pdf", "A.pdf"]);
  await row(0).dragTo(row(1), {
    sourcePosition: { x: 12, y: 12 },
    targetPosition: { x: 18, y: 18 },
  });
  assert.deepEqual(await names(), ["A.pdf", "B.pdf"]);
  await scan("populated light");
  await merge("A1 A2 A3 A4 A5 B1 B2 B3 B4 B5 B6", {
    filename: "merged-document.pdf",
  });
  await button("Preview Merged PDF").click();
  await page.locator(".pdf-modal canvas").waitFor();
  await page.keyboard.press("Escape");

  await openRange(0, "1-4");
  await openRange(1, "2,5,6");
  await merge("A1 A2 A3 A4 B2 B5 B6");
  await openRange(0, "3,1,5,3");
  await merge("A3 A1 A5 B2 B5 B6");
  await row(0).getByRole("button", { name: "Odd Pages" }).click();
  await row(1).getByRole("button", { name: "Even Pages" }).click();
  await row(0).getByTitle("Rotate right").click();
  await page.getByRole("button", { name: /Document Metadata/ }).click();
  await page.getByLabel("Title", { exact: true }).fill("Synthetic collection");
  await page.getByLabel("Output Filename").fill("résumé.PDF.pdf.");
  await merge("A1 A3 A5 B2 B4 B6", {
    filename: "résumé.pdf",
    rotation: 90,
    title: "Synthetic collection",
  });
  await merge("A1 A3 A5 B2 B4 B6");
  await scan("result light");
  // An abandoned Blob read must never create a PDF.js document or worker.
  await page.waitForFunction(() => window.qaActiveWorkers === 0);
  const beforeAbandonedPreview = await page.evaluate(
    () => window.qaWorkerStarts,
  );
  await page.evaluate(() => {
    const oldRead = Blob.prototype.arrayBuffer;
    Blob.prototype.arrayBuffer = async function (...args) {
      Blob.prototype.arrayBuffer = oldRead;
      await new Promise((resolve) => {
        window.qaReleasePreview = resolve;
      });
      return oldRead.apply(this, args);
    };
  });
  await button("Preview Merged PDF").click();
  await page.waitForFunction(() => !!window.qaReleasePreview);
  await page.keyboard.press("Escape");
  await page.locator(".pdf-modal").waitFor({ state: "hidden" });
  await page.evaluate(() => window.qaReleasePreview());
  await row(0).getByTitle("Preview").click();
  await page.locator(".pdf-modal canvas").waitFor();
  assert.equal(
    await page.evaluate(() => window.qaWorkerStarts),
    beforeAbandonedPreview + 1,
  );
  await page.keyboard.press("Escape");
  await openRange(0, "1,");
  assert(await button("Merge PDFs").isDisabled());
  assert.equal(
    await row(0)
      .getByRole("textbox", { name: "Page range" })
      .getAttribute("aria-invalid"),
    "true",
  );
  await scan("range error light");

  const longName = "資料".repeat(110) + ".pdf";
  await upload(
    [longName, C],
    ["X".repeat(220) + ".txt", Buffer.from("not a PDF")],
  );
  await waitRows(3);
  await idle();
  for (const [width, height] of [
    [1440, 1000],
    [768, 1024],
    [390, 844],
  ])
    await assertFits(width, height);
  await row(2)
    .getByRole("button", { name: "Preview " + longName })
    .click();
  await page.locator(".pdf-modal canvas").waitFor();
  await assertFits(390, 844);
  await page.keyboard.press("Escape");
  await row(2)
    .getByRole("button", { name: "Remove " + longName })
    .click();

  await page.emulateMedia({ colorScheme: "dark" });
  await page.waitForFunction(() =>
    document.documentElement.classList.contains("dark"),
  );
  await scan("populated dark");
  await row(0).getByTitle("Preview").click();
  await page.locator(".pdf-modal canvas").waitFor();
  await scan("preview dark");
  await page.keyboard.press("Escape");
  await row(0).getByRole("button", { name: "All Pages", exact: true }).click();
  await merge("A1 A2 A3 A4 A5 B2 B4 B6");
  await scan("result dark");

  await upload(["held-reset.pdf", C]);
  await readHeld("held-reset.pdf");
  await button("Reset").click();
  await waitRows(0);
  await release("held-reset.pdf");
  await upload(["A.pdf", A], ["B.pdf", B]);
  await waitRows(2);
  await idle();
  assert.deepEqual(await names(), ["A.pdf", "B.pdf"]);
  await upload(["held-remove-all.pdf", C]);
  await readHeld("held-remove-all.pdf");
  await button("Remove All").click();
  await waitRows(0);
  await release("held-remove-all.pdf");
  await upload(["A.pdf", A], ["B.pdf", B]);
  await waitRows(2);
  await idle();
  assert.deepEqual(await names(), ["A.pdf", "B.pdf"]);

  await upload(["held-obsolete.pdf", Buffer.from("unreadable")]);
  await readHeld("held-obsolete.pdf");
  await button("Reset").click();
  await waitRows(0);
  await upload(["A.pdf", A], ["B.pdf", B]);
  await waitRows(2);
  await idle();
  await release("held-obsolete.pdf");
  await merge("A1 A2 A3 A4 A5 B1 B2 B3 B4 B5 B6");
  assert.equal(await page.getByText(/held-obsolete/).count(), 0);

  await upload(["held-unmount.pdf", C]);
  await readHeld("held-unmount.pdf");
  await page
    .locator(".tool-breadcrumb")
    .getByRole("link", { name: "PDF Tools" })
    .click();
  await page.waitForURL("**/tools/category/pdf");
  await release("held-unmount.pdf");
  await page.goBack();
  await page.waitForURL("**/tools/pdf-merger");
  await waitRows(0);
  await upload(["A.pdf", A], ["B.pdf", B]);
  await waitRows(2);
  await idle();
  assert.deepEqual(await names(), ["A.pdf", "B.pdf"]);

  // Blob construction is the last asynchronous merge boundary before result publication.
  for (const [action, after] of [
    [".pdf-doc:first-child button[title='Move down']", ["B.pdf", "A.pdf"]],
    [
      ".pdf-doc:first-child .pdf-page-modes button:nth-child(3)",
      ["B.pdf", "A.pdf"],
    ],
    [".pdf-process button", ["B.pdf", "A.pdf"]],
  ]) {
    if (
      action.includes("page-modes") &&
      !(await row(0).locator(".pdf-page-select").count())
    )
      await row(0).getByTitle("Page selection").click();
    await page.evaluate((selector) => {
      window.qaInvoked = false;
      window.qaBeforePublication = () => {
        const button = document.querySelector(selector);
        window.qaInvoked = !!button;
        button?.click();
      };
    }, action);
    await button("Merge PDFs").click();
    await page.waitForFunction(() => window.qaInvoked === true);
    await button("Merge PDFs").waitFor();
    assert.deepEqual(await names(), after);
    assert.equal(await result().count(), 0);
  }
  await merge("B1 B3 B5 A1 A2 A3 A4 A5");
  await button("Reset").click();
  await waitRows(0);

  await upload(
    ...Array.from({ length: 19 }, (_, i) => ["slot-" + i + ".pdf", C]),
  );
  await waitRows(19);
  await idle();
  await upload(["held-first.pdf", A]);
  await readHeld("held-first.pdf");
  await drop("held-second.pdf", B);
  await release("held-first.pdf");
  await waitRows(20);
  await idle();
  assert.equal(
    await row(19).locator("strong").first().textContent(),
    "held-first.pdf",
  );
  await page.getByText("Only 20 PDFs can be added.", { exact: true }).waitFor();
  await button("Reset").click();

  const max = 25 * 1024 * 1024;
  await upload(
    ...Array.from({ length: 4 }, (_, i) => [
      "size-" + max + "-" + i + ".pdf",
      C,
    ]),
    ["size-1-extra.pdf", C],
    ["size-" + (max + 1) + "-large.pdf", C],
  );
  await waitRows(4);
  await idle();
  await page
    .getByText(/exceed 100 MiB/)
    .first()
    .waitFor();
  await page
    .getByText(/25 MiB or smaller/)
    .first()
    .waitFor();
  await row(3).getByTitle("Remove").click();
  await waitRows(3);
  const finalSizeFile = "held-size-" + max + "-boundary.pdf";
  await upload([finalSizeFile, C]);
  await readHeld(finalSizeFile);
  await drop("size-1-overlap.pdf", B);
  await release(finalSizeFile);
  await waitRows(4);
  await idle();
  await page
    .getByText(/size-1-overlap.pdf: The batch would exceed 100 MiB/)
    .waitFor();
  await button("Reset").click();
  await upload(
    ["zero.pdf", await fixture("Z", 0)],
    ["renamed.pdf", Buffer.from("renamed text")],
    ["C.pdf", C],
  );
  await waitRows(1);
  await idle();
  await page.getByText(/PDF contains no pages/).waitFor();
  await page.getByText(/does not have a PDF signature/).waitFor();
  await button("Reset").click();

  const thousand = await fixture("L", 1000, { draw: false });
  await upload(
    ["1.pdf", thousand],
    ["2.pdf", thousand],
    ["3.pdf", thousand],
    ["pages-over.pdf", C],
    ["per-file-over.pdf", await fixture("X", 1001, { draw: false })],
  );
  await waitRows(3);
  await idle();
  await page.getByText(/exceed 3,000 original pages/).waitFor();
  await page.getByText(/exceeds 1,000 original pages/).waitFor();
  await row(2).getByTitle("Remove").click();
  await waitRows(2);
  await upload(["held-page-boundary.pdf", thousand]);
  await readHeld("held-page-boundary.pdf");
  await drop("page-overlap.pdf", C);
  await release("held-page-boundary.pdf");
  await waitRows(3);
  await idle();
  await page
    .getByText(/page-overlap.pdf: The batch would exceed 3,000 original pages/)
    .waitFor();
  const storage = await page.evaluate(async () => ({
    local: Object.keys(localStorage),
    session: Object.keys(sessionStorage),
    databases: await indexedDB.databases(),
  }));
  assert(
    storage.local.every((key) =>
      ["theme", "toolnest:recent", "toolnest:favorites"].includes(key),
    ),
  );
  assert.deepEqual(storage.session, []);
  assert.deepEqual(storage.databases, []);
  const origin = new URL(base).origin;
  assert(
    requests.some(
      ([, url]) => url.startsWith(origin) && url.includes("pdf.worker"),
    ),
  );
  assert(
    requests.every(
      ([method, url, data]) =>
        (method === "GET" || method === "HEAD") &&
        !data &&
        new URL(url).origin === origin,
    ),
  );
  assert.deepEqual(errors, []);
  console.log(
    "Browser",
    browser.version(),
    "worker events",
    workers.length,
    "storage",
    storage,
  );
  const longTasks = await page.evaluate(() => window.qaLongTasks);
  console.log(
    "Whole-run browser long tasks",
    longTasks.length,
    "maximum",
    Math.max(0, ...longTasks),
    "ms",
  );
  assert.deepEqual(violations, [], "Axe violations");
  console.log("PDF Merger QA passed.");
}
