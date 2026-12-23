import { expect, it } from "vitest";
import { drag, fit, oriented, safeSize, validBox } from "./image-cropper";
const s = { width: 800, height: 600 };
it("fits square, widescreen and rotated selections", () => {
  expect(fit(s, 1)).toEqual({ x: 100, y: 0, width: 600, height: 600 });
  expect(fit(s, 16 / 9).height).toBe(450);
  expect(oriented(s, -1)).toEqual({ width: 600, height: 800 });
});
it("bounds moves, pans and corner drags", () => {
  const b = fit(s, 1, 0.5);
  expect(drag(b, s, "move", 900, 900, 0).x).toBe(500);
  expect(drag(b, s, "pan", 50, 0, 0).x).toBe(200);
  expect(drag(b, s, "se", 10, 20, 0)).toMatchObject({
    width: 310,
    height: 320,
  });
  expect(drag(b, s, "nw", -10, 0, 1)).toMatchObject({
    width: 310,
    height: 310,
  });
});
it("rejects unsafe sizes and invalid coordinates", () => {
  for (const width of [0, -1, 2.5, 16385, NaN])
    expect(safeSize({ width, height: 1 })).toBe(false);
  expect(safeSize({ width: 10000, height: 6000 })).toBe(false);
  expect(validBox({ ...s, x: 1, y: 0 }, s)).toBe(false);
});
