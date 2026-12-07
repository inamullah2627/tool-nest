import { describe, expect, it } from "vitest";
import {
  batchReduction,
  calculateOutputDimensions,
  finalizeEncodedBlob,
  inspectImageHeader,
  inspectImageFileHeader,
  outputFilename,
  reductionPercent,
  shouldRetainOriginal,
  selectTargetCandidate,
  targetReachedForBlob,
  validateImageFile,
} from "./image-compressor";

describe("image compressor utilities", () => {
  it("recognizes supported image signatures", () => {
    expect(inspectImageHeader(Uint8Array.from([0xff, 0xd8, 0xff])).format).toBe(
      "jpeg",
    );
    expect(
      inspectImageHeader(
        Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]),
      ).format,
    ).toBe("png");
    const webp = new Uint8Array(16);
    webp.set(
      [..."RIFF"].map((value) => value.charCodeAt(0)),
      0,
    );
    webp.set(
      [..."WEBP"].map((value) => value.charCodeAt(0)),
      8,
    );
    expect(inspectImageHeader(webp).format).toBe("webp");
  });
  it("rejects GIF and detects animated PNG", () => {
    expect(
      inspectImageHeader(new TextEncoder().encode("GIF89a")).animated,
    ).toBe(true);
    const png = new Uint8Array(32);
    png.set([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]);
    png.set(new TextEncoder().encode("acTL"), 12);
    expect(inspectImageHeader(png).animated).toBe(true);
  });
  it("detects APNG animation beyond the former 128 KiB prefix", async () => {
    const signature = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]);
    const textLength = 130 * 1024;
    const textHeader = new Uint8Array(8);
    new DataView(textHeader.buffer).setUint32(0, textLength, false);
    textHeader.set(new TextEncoder().encode("tEXt"), 4);
    const animationHeader = new Uint8Array(8);
    animationHeader.set(new TextEncoder().encode("acTL"), 4);
    const file = new Blob([
      signature,
      textHeader,
      new Uint8Array(textLength),
      new Uint8Array(4),
      animationHeader,
      new Uint8Array(4),
    ]);
    expect(await inspectImageFileHeader(file)).toEqual({
      format: "png",
      animated: true,
    });
  });
  it("validates size and extension", () => {
    expect(validateImageFile({ name: "x.png", size: 0 })).toMatch(/empty/);
    expect(validateImageFile({ name: "x.svg", size: 10 })).toMatch(/JPG/);
    expect(validateImageFile({ name: "x.webp", size: 10 })).toBeUndefined();
  });
  it("resizes proportionally without upscaling", () => {
    expect(
      calculateOutputDimensions(1200, 800, {
        resize: true,
        width: 600,
        height: 600,
        preserveAspectRatio: true,
        preventUpscale: true,
      }),
    ).toEqual({ width: 600, height: 400 });
    expect(
      calculateOutputDimensions(400, 200, {
        resize: true,
        width: 800,
        height: 800,
        preserveAspectRatio: true,
        preventUpscale: true,
      }),
    ).toEqual({ width: 400, height: 200 });
  });
  it("uses byte-weighted batch reduction and safe filenames", () => {
    expect(reductionPercent(100, 75)).toBe(25);
    expect(
      batchReduction([
        { original: 1000, output: 500 },
        { original: 100, output: 100 },
      ]).percent,
    ).toBeCloseTo(45.45, 1);
    expect(outputFilename("photo.PNG", "-compressed", "jpeg")).toBe(
      "photo-compressed.jpg",
    );
    expect(shouldRetainOriginal(100, 110, true, true)).toBe(true);
    expect(shouldRetainOriginal(100, 110, false, true)).toBe(false);
  });
  it("calculates target status from the final returned blob size", () => {
    expect(targetReachedForBlob({ size: 99 }, 100)).toBe(true);
    expect(targetReachedForBlob({ size: 100 }, 100)).toBe(true);
    expect(targetReachedForBlob({ size: 101 }, 100)).toBe(false);
    expect(targetReachedForBlob({ size: 50 }, 0)).toBe(false);
  });
  it.each([
    [99, 100, true],
    [100, 100, true],
    [101, 100, false],
  ])(
    "uses an encoded output of %i bytes against a %i-byte target",
    (size, target, reached) => {
      const result = finalizeEncodedBlob(
        new Blob([new Uint8Array(200)]),
        new Blob([new Uint8Array(size)]),
        {
          preventLargerOutput: true,
          sameFormat: true,
          sameDimensions: true,
          targetBytes: target,
        },
      );
      expect(result.retainedOriginal).toBe(false);
      expect(result.targetReached).toBe(reached);
    },
  );
  it.each([
    [99, 100, true],
    [100, 100, true],
    [101, 100, false],
  ])(
    "uses a retained original of %i bytes for final target status",
    (size, target, reached) => {
      const original = new Blob([new Uint8Array(size)]);
      const result = finalizeEncodedBlob(
        original,
        new Blob([new Uint8Array(size + 20)]),
        {
          preventLargerOutput: true,
          sameFormat: true,
          sameDimensions: true,
          targetBytes: target,
        },
      );
      expect(result.blob).toBe(original);
      expect(result.retainedOriginal).toBe(true);
      expect(result.targetReached).toBe(reached);
    },
  );
  it("does not retain originals after format conversion or resizing", () => {
    const original = new Blob([new Uint8Array(50)]);
    const encoded = new Blob([new Uint8Array(70)]);
    expect(
      finalizeEncodedBlob(original, encoded, {
        preventLargerOutput: true,
        sameFormat: false,
        sameDimensions: true,
        targetBytes: 100,
      }).retainedOriginal,
    ).toBe(false);
    expect(
      finalizeEncodedBlob(original, encoded, {
        preventLargerOutput: true,
        sameFormat: true,
        sameDimensions: false,
        targetBytes: 100,
      }).retainedOriginal,
    ).toBe(false);
  });
  it("selects the highest attempted quality within target", () => {
    const candidate = selectTargetCandidate(
      [
        { blob: new Blob([new Uint8Array(90)]), quality: 0.4 },
        { blob: new Blob([new Uint8Array(95)]), quality: 0.6 },
        { blob: new Blob([new Uint8Array(110)]), quality: 0.8 },
      ],
      100,
    );
    expect(candidate.quality).toBe(0.6);
  });
  it("selects the smallest measured candidate when a target is unreachable", () => {
    const candidate = selectTargetCandidate(
      [
        { blob: new Blob([new Uint8Array(130)]), quality: 0.5 },
        { blob: new Blob([new Uint8Array(120)]), quality: 0.1 },
        { blob: new Blob([new Uint8Array(125)]), quality: 0.2 },
      ],
      100,
    );
    expect(candidate.blob.size).toBe(120);
    expect(candidate.quality).toBe(0.1);
  });
});
