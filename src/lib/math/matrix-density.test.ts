import { describe, expect, it } from "vitest";
import { calculateMatrixDensity, parseMatrix } from "./matrix-density";

describe("matrix density", () => {
  it("counts rectangular matrices and complements", () => {
    expect(calculateMatrixDensity(parseMatrix("1 0 -2\n0 0 3"))).toMatchObject({ total: 6, zero: 3, nonzero: 3, density: 0.5, sparsity: 0.5 });
  });
  it("rejects inconsistent rows", () => {
    expect(() => calculateMatrixDensity([[1], [1, 2]])).toThrow();
  });
});
