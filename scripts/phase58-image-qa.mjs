import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const base = process.env.QA_BASE_URL ?? "http://127.0.0.1:3000";
const browser = await chromium.launch();
const evidence = [];
await mkdir("qa/phase58/images", { recursive: true });
try {
  const page = await browser.newPage({ acceptDownloads: true });
  page.on("dialog", (d) => d.accept());
  await page.goto(`${base}/tools/image-compressor`);
  const fixtures = await page.evaluate(async () => {
    const result = {};
    for (const format of ["jpeg", "png", "webp"]) {
      const canvas = document.createElement("canvas");
      canvas.width = format === "png" ? 800 : 1920;
      canvas.height = format === "png" ? 600 : 1080;
      const ctx = canvas.getContext("2d");
      const gradient = ctx.createLinearGradient(
        0,
        0,
        canvas.width,
        canvas.height,
      );
      gradient.addColorStop(0, "#e63946");
      gradient.addColorStop(0.5, "#457b9d");
      gradient.addColorStop(1, "#1d3557");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      // Deterministic geometry, without platform-dependent fonts or random data.
      for (let i = 0; i < 450; i++) {
        ctx.fillStyle = `hsla(${i % 360},80%,60%,.5)`;
        ctx.fillRect((i * 83) % canvas.width, (i * 47) % canvas.height, 80, 50);
      }
      if (format === "png") ctx.clearRect(0, 0, 50, 50);
      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, `image/${format}`, 0.94),
      );
      result[format] = {
        bytes: [...new Uint8Array(await blob.arrayBuffer())],
        width: canvas.width,
        height: canvas.height,
      };
    }
    return result;
  });
  for (const [format, fixture] of Object.entries(fixtures))
    await writeFile(
      `qa/phase58/images/input.${format}`,
      Buffer.from(fixture.bytes),
    );

  for (const scenario of [
    { input: "jpeg", output: "jpeg", target: null },
    { input: "png", output: "png", target: null },
    { input: "webp", output: "webp", target: null },
    { input: "jpeg", output: "jpeg", target: 50 },
    { input: "jpeg", output: "jpeg", target: 100 },
    { input: "jpeg", output: "jpeg", target: 1 },
    { input: "png", output: "jpeg", target: null },
    { input: "jpeg", output: "webp", target: 50 },
    { input: "jpeg", output: "jpeg", target: null, resize: true },
  ]) {
    await page.goto(`${base}/tools/image-compressor`);
    const source = fixtures[scenario.input];
    await page.locator('input[type="file"]').setInputFiles({
      name: `synthetic.${scenario.input}`,
      mimeType: `image/${scenario.input}`,
      buffer: Buffer.from(source.bytes),
    });
    await page.locator('img[alt^="Original "]').waitFor();
    await page
      .locator(".image-formats button")
      .filter({
        has: page.locator("b", {
          hasText:
            scenario.output === "jpeg"
              ? /^JPG$/
              : new RegExp(`^${scenario.output.toUpperCase()}$`),
        }),
      })
      .click();
    if (scenario.target) {
      await page
        .getByRole("button", { name: "Target Size", exact: true })
        .click();
      await page
        .getByLabel("Target File Size", { exact: false })
        .locator("input")
        .count()
        .then(async (count) => {
          if (count)
            await page
              .getByLabel("Target File Size", { exact: false })
              .locator("input")
              .fill(String(scenario.target));
          else
            await page
              .locator(".image-target-input input")
              .fill(String(scenario.target));
        });
    }
    if (scenario.resize) {
      await page.getByRole("button", { name: "Advanced Settings" }).click();
      await page.getByLabel("Resize images").check();
      await page.getByLabel("Maximum Width (px)").fill("800");
      await page.getByLabel("Maximum Height (px)").fill("600");
    }
    await page
      .getByRole("button", { name: "Compress Image", exact: true })
      .click();
    await page.getByText("Actual result", { exact: true }).waitFor();
    const pending = page.waitForEvent("download");
    await page.getByRole("button", { name: /Download Image/ }).click();
    const download = await pending;
    const bytes = await readFile(await download.path());
    const format =
      bytes[0] === 0xff && bytes[1] === 0xd8
        ? "jpeg"
        : bytes.subarray(1, 4).toString() === "PNG"
          ? "png"
          : bytes.subarray(8, 12).toString() === "WEBP"
            ? "webp"
            : "unknown";
    const decoded = await page.evaluate(
      async (data) => {
        const bitmap = await createImageBitmap(
          new Blob([new Uint8Array(data)]),
        );
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(bitmap, 0, 0);
        const result = {
          width: bitmap.width,
          height: bitmap.height,
          cornerAlpha: ctx.getImageData(0, 0, 1, 1).data[3],
        };
        bitmap.close();
        return result;
      },
      [...bytes],
    );
    const warning = await page
      .getByText(/The target size could not be reached at the safe minimum/)
      .isVisible();
    const targetReached = scenario.target
      ? bytes.length <= scenario.target * 1024
      : null;
    assert.equal(format, scenario.output);
    assert.equal(decoded.width, scenario.resize ? 800 : source.width);
    assert.equal(decoded.height, scenario.resize ? 450 : source.height);
    if (scenario.input === "png")
      assert.equal(decoded.cornerAlpha, scenario.output === "png" ? 0 : 255);
    if (scenario.target) assert.equal(warning, !targetReached);
    if ([50, 100].includes(scenario.target)) assert.equal(targetReached, true);
    if (scenario.target === 1) assert.equal(targetReached, false);
    const entry = {
      ...scenario,
      inputDimensions: `${source.width}x${source.height}`,
      inputBytes: source.bytes.length,
      targetBytes: scenario.target ? scenario.target * 1024 : null,
      outputBytes: bytes.length,
      outputFormat: format,
      ...decoded,
      targetReached,
      warning,
      quality: scenario.target ? "automatic (10–75%)" : "75%",
      browser: browser.version(),
    };
    evidence.push(entry);
    await writeFile(
      `qa/phase58/images/output-${evidence.length}.${format}`,
      bytes,
    );
    await writeFile(
      "qa/phase58/image-evidence.json",
      JSON.stringify(evidence, null, 2),
    );
    console.log(JSON.stringify(entry));
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await page.locator(".image-confirm button.primary").click();
    await page.locator('img[alt^="Original "]').waitFor({ state: "detached" });
    assert.equal(await page.locator('img[alt^="Original "]').count(), 0);
    assert(
      await page.getByRole("button", { name: /Download Image/ }).isDisabled(),
    );
  }
  await page.locator('input[type="file"]').setInputFiles({
    name: "invalid.png",
    mimeType: "image/png",
    buffer: Buffer.from("not an image"),
  });
  await page
    .locator(".image-notice")
    .filter({ hasText: "Unsupported or corrupted file" })
    .waitFor();
  await page.locator('input[type="file"]').setInputFiles({
    name: "recovery.jpeg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(fixtures.jpeg.bytes),
  });
  await page.locator('img[alt^="Original "]').waitFor();
  await page
    .getByRole("button", { name: "Compress Image", exact: true })
    .click();
  await page.getByText("Actual result", { exact: true }).waitFor();
  console.log(
    "PASS: invalid input recovery and reset; downloaded output format, bytes, dimensions and alpha verified.",
  );
} finally {
  await browser.close();
}
