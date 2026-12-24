import { it, expect } from "vitest";
import { dimensions, initial } from "./image-resizer";
import { searchGlobalContent } from "../search/global-search";
import { validateImageFile, MAX_IMAGE_BYTES } from "./image-compressor";
const size = { width: 400, height: 300 },
  s = initial(size);
it("locks each source to the edited axis", () => {
  expect(dimensions(size, { ...s, width: "200" })).toEqual({
    width: 200,
    height: 150,
  });
  expect(dimensions(size, { ...s, axis: "height", height: "60" })).toEqual({
    width: 80,
    height: 60,
  });
  expect(
    dimensions(size, { ...s, mode: "percentage", percent: "12.5" }),
  ).toEqual({ width: 50, height: 38 });
});
it.each([1920, 1080, 321])("sets exact width %i", (width) =>
  expect(
    dimensions(size, {
      ...s,
      locked: false,
      width: String(width),
      height: "1080",
    }),
  ).toEqual({ width, height: 1080 }),
);
it.each(["", "0", "-1", "0.5", "16385", "10000"])(
  "rejects invalid or unsafe size %s",
  (width) => expect(dimensions(size, { ...s, width })).toBeNull(),
);
it("checks input size and format", () => {
  expect(
    validateImageFile({ name: "test.png", size: MAX_IMAGE_BYTES + 1 }),
  ).toBeTruthy();
  expect(validateImageFile({ name: "test.gif", size: 42 })).toBeTruthy();
});
it.each(["image resizer", "resize image", "photo resizer"])(
  "finds %s",
  (query) =>
    expect(
      searchGlobalContent(query).some((r) => r.title === "Image Resizer"),
    ).toBe(true),
);
