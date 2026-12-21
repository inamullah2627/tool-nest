import { describe, expect, it } from "vitest";
import { layout, defaults, checkJpeg } from "./jpg-to-pdf";
describe("JPG to PDF", () => {
  it("sizes pages to oriented photos and adds margins", () => {
    const page = layout(400, 200, {
      ...defaults,
      "Page size": "Fit to image",
      Margins: "12 mm",
    });
    expect(page.width).toBeCloseTo(300 + (24 * 72) / 25.4);
    expect(page.height).toBeCloseTo(150 + (24 * 72) / 25.4);
  });
  it("scales uniformly to fit or cover landscape paper", () => {
    const settings = {
      ...defaults,
      "Page size": "Letter",
      Orientation: "Landscape",
    } as const;
    expect(layout(100, 100, settings)).toMatchObject({
      width: 792,
      height: 612,
      scale: 6.12,
    });
    expect(
      layout(100, 100, { ...settings, "Image fit": "Fill and crop" }).scale,
    ).toBe(7.92);
  });
  it("rejects renamed or empty files", async () => {
    await expect(checkJpeg(new File(["fake"], "test.jpg"))).rejects.toThrow(
      /JPEG/,
    );
    await expect(checkJpeg(new File([], "empty.jpeg"))).rejects.toThrow(
      /empty/,
    );
  });
});
