import { describe, expect, it } from "vitest";
import { parsePageRange, safePdfFilename, selectedPages, validatePdfFile } from "./pdf-merger";
describe("PDF merger utilities", () => {
  it("parses ranges, removes duplicates and preserves page order", () => expect(parsePageRange("1-3, 2, 5, 3", 6).pages).toEqual([1,2,3,5]));
  it("rejects malformed and out-of-bounds ranges", () => { expect(parsePageRange("3-1", 4).error).toBeTruthy(); expect(parsePageRange("5", 4).error).toBeTruthy(); });
  it("selects odd and even pages", () => { expect(selectedPages({mode:"odd",range:""},5).pages).toEqual([1,3,5]); expect(selectedPages({mode:"even",range:""},5).pages).toEqual([2,4]); });
  it("validates files and sanitizes output names", () => { expect(validatePdfFile({name:"a.pdf",size:10})).toBeUndefined(); expect(validatePdfFile({name:"a.txt",size:10})).toMatch(/PDF/); expect(safePdfFilename(" report?.pdf ")).toBe("report-.pdf"); });
});
