import { expect, it } from "vitest";
import {
  BULK_SLUG_LINE_LIMIT,
  SEO_TEXT_LIMIT,
  metadataLimitError,
  slugInputLimitError,
} from "./input-limits";

it("accepts Unicode at the limit and rejects oversize values without truncation", () => {
  const title = "\u{1f600}".repeat(SEO_TEXT_LIMIT / 2);
  expect(slugInputLimitError(title, "title")).toBe("");
  expect(slugInputLimitError(title + "x", "title")).toBeTruthy();
  expect(metadataLimitError({}, "title", title)).toBe("");
  expect(metadataLimitError({}, "title", title + "x")).toBeTruthy();
});

it("enforces both the aggregate metadata budget and bulk line budget", () => {
  const fields = Object.fromEntries(
    Array.from({ length: 8 }, (_, n) => [n, "x".repeat(SEO_TEXT_LIMIT)]),
  );
  expect(metadataLimitError(fields, "other", "x")).toMatch(/in total/);
  expect(metadataLimitError(fields, "0", "x")).toBe("");
  const bulk = "title\r\n".repeat(BULK_SLUG_LINE_LIMIT);
  expect(slugInputLimitError(bulk, "bulk")).toBe("");
  expect(slugInputLimitError(bulk + "one more", "bulk")).toMatch(/5,000 lines/);
  expect(slugInputLimitError("a".repeat(SEO_TEXT_LIMIT + 1), "bulk")).toMatch(/per line/);
});
