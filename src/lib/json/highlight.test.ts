import { describe, expect, it } from "vitest";
import { highlightJsonLine } from "./highlight";

describe("JSON syntax highlighting", () => {
  it("distinguishes an identical key and string value", () => {
    expect(highlightJsonLine('{"same":"same"}')).toEqual([
      { text: "{" },
      { text: '"same"', kind: "key" },
      { text: ":" },
      { text: '"same"', kind: "string" },
      { text: "}" },
    ]);
  });

  it("classifies literals and exponent numbers", () => {
    expect(highlightJsonLine("[true, null, -1.2e+3]")).toMatchObject([
      { text: "[" },
      { text: "true", kind: "literal" },
      { text: ", " },
      { text: "null", kind: "literal" },
      { text: ", " },
      { text: "-1.2e+3", kind: "number" },
      { text: "]" },
    ]);
  });
});
