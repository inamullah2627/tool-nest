import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { PDFDocument } from "pdf-lib";
import {
  getDocument,
  PasswordResponses,
} from "pdfjs-dist/legacy/build/pdf.mjs";
import { encryptedBlankPdf } from "./phase58-encrypted-fixture.mjs";

const base = process.env.QA_BASE_URL ?? "http://127.0.0.1:3000";
const fixture = "qa/phase58/encrypted-blank.pdf";
await mkdir("qa/phase58", { recursive: true });
const bytes = encryptedBlankPdf();
await writeFile(fixture, bytes);
const locked = getDocument({ data: Uint8Array.from(bytes) });
await assert.rejects(
  locked.promise,
  (error) => error.code === PasswordResponses.NEED_PASSWORD,
);
await locked.destroy();
const unlocked = getDocument({
  data: Uint8Array.from(bytes),
  password: "qa-password",
});
assert.equal((await unlocked.promise).numPages, 1);
await unlocked.destroy();
const browser = await chromium.launch();
const evidence = [];
try {
  const page = await browser.newPage();
  await page.goto(`${base}/tools/pdf-merger`);
  await page.locator('input[type="file"]').setInputFiles(fixture);
  await page
    .getByText("Password-protected or encrypted PDFs are not supported.", {
      exact: false,
    })
    .waitFor();
  assert.equal(await page.locator(".pdf-doc").count(), 0);
  const pdf = await PDFDocument.create();
  pdf.addPage([300, 400]).drawText("RECOVERY");
  const valid = Buffer.from(await pdf.save());
  await page.locator('input[type="file"]').setInputFiles([
    { name: "recovery-a.pdf", mimeType: "application/pdf", buffer: valid },
    { name: "recovery-b.pdf", mimeType: "application/pdf", buffer: valid },
  ]);
  await page.getByRole("button", { name: "Merge PDFs", exact: true }).click();
  await page.getByRole("region", { name: "Merged PDF result" }).waitFor();
  const pending = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download Merged PDF", exact: true })
    .click();
  const downloaded = await pending;
  assert.equal(
    (
      await PDFDocument.load(await readFile(await downloaded.path()))
    ).getPageCount(),
    2,
  );
  evidence.push({
    test: "encrypted rejection and recovery",
    result:
      "password requirement independently verified; rejected in UI; subsequent two-page merge downloaded and reopened",
  });
  await page.close();
  for (const [locale, lower, upper] of [
    ["en-US", "i i\u0307 i ı café", "I İ I I CAFÉ"],
    ["tr-TR", "ı i i ı café", "I İ İ I CAFÉ"],
  ]) {
    const context = await browser.newContext({ locale });
    const page = await context.newPage();
    await page.goto(`${base}/tools/case-converter`);
    await page
      .getByLabel("Original text", { exact: true })
      .fill("I İ i ı Café");
    await page.getByRole("radio", { name: /^lowercase/ }).click();
    console.log(
      "Lowercase",
      locale,
      await page.getByLabel("Converted text", { exact: true }).inputValue(),
    );
    await page.waitForFunction(
      (expected) =>
        document.querySelector('textarea[aria-label="Converted text"]')
          ?.value === expected,
      lower,
    );
    assert.equal(
      await page.getByLabel("Converted text", { exact: true }).inputValue(),
      lower,
    );
    await page.getByRole("radio", { name: /^UPPERCASE/ }).click();
    console.log(
      "Uppercase",
      locale,
      await page.getByLabel("Converted text", { exact: true }).inputValue(),
    );
    await page.waitForFunction(
      (expected) =>
        document.querySelector('textarea[aria-label="Converted text"]')
          ?.value === expected,
      upper,
    );
    evidence.push({
      test: "locale casing",
      locale,
      input: "I İ i ı Café",
      lower,
      upper,
    });
    await context.close();
  }
  await mkdir("qa/phase58", { recursive: true });
  await writeFile(
    "qa/phase58/extra-evidence.json",
    JSON.stringify(evidence, null, 2),
  );
  console.log(JSON.stringify(evidence, null, 2));
} finally {
  await browser.close();
}
