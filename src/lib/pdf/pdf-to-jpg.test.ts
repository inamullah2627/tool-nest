import { it, expect } from "vitest";
import {
  validateSource,
  pageFilename,
  imageSize,
  withDensity,
} from "./pdf-to-jpg";
it("accepts a single PDF up to 50 MiB", () => {
  expect(validateSource({ name: "A.PDF", size: 50 * 1048576 })).toBeUndefined();
  expect(validateSource({ name: "x.pdf", size: 50 * 1048576 + 1 })).toMatch(
    /50/,
  );
  expect(validateSource({ name: "x.jpg", size: 12 })).toMatch(/PDF/);
});
it("retains original page numbers and sanitizes names", () => {
  expect(pageFilename("slides.PDF", 7)).toBe("slides-page-007.jpg");
  expect(pageFilename("a/b.pdf", 122)).toBe("a-b-page-122.jpg");
});
it("bounds canvas memory before drawing", () => {
  expect(imageSize(120.2, 70.9)).toEqual({ width: 120, height: 71 });
  for (const pair of [
    [5000, 5000],
    [Infinity, 2],
    [0, 100],
    [8193, 4],
  ])
    expect(() => imageSize(pair[0], pair[1])).toThrow();
});
it("sets both density fields without mutating the input", () => {
  const bytes = new Uint8Array(20);
  bytes.set([255, 216, 255, 224, 0, 16, 74, 70, 73, 70, 0]);
  expect([...withDensity(bytes, 300).slice(13, 18)]).toEqual([1, 1, 44, 1, 44]);
  expect(bytes[13]).toBe(0);
});
