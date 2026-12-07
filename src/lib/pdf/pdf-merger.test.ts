import { describe, expect, it } from "vitest";
import { PDFDocument, degrees } from "pdf-lib";
import {
  MAX_PDF_FILE_BYTES,
  MAX_PDF_RANGE_LENGTH,
  inspectPdf,
  mergePdfDocuments,
  parsePageRange,
  safePdfFilename,
  selectedPages,
  validatePdfFile,
} from "./pdf-merger";

async function fixture(count: number) {
  const pdf = await PDFDocument.create();
  for (let index = 0; index < count; index++) {
    const page = pdf.addPage([400 + index * 10, 600 - index * 10]);
    page.drawText("Page " + (index + 1));
    if (index === 1) page.setRotation(degrees(90));
  }
  return (await pdf.save({ addDefaultPage: false })).slice().buffer;
}

describe("PDF merger utilities", () => {
  it.each([
    ["1-3", [1, 2, 3]],
    ["3,1,2", [3, 1, 2]],
    ["1,1,2", [1, 2]],
    ["1-3, 2-4", [1, 2, 3, 4]],
    ["3,1,5,3", [3, 1, 5]],
  ])("keeps the order of first occurrences for %s", (range, pages) => {
    expect(parsePageRange(range, 6)).toEqual({ pages });
  });

  it.each(["3-1", "0", "7", "1,", "1.5", "1–3", "1,999999999999999999999", ""])(
    "rejects all pages in invalid input %s",
    (range) => {
      expect(parsePageRange(range, 6)).toEqual({
        pages: [],
        error: expect.any(String),
      });
    },
  );

  it("handles heavily overlapping ranges and bounds the input", () => {
    expect(
      parsePageRange(Array(1500).fill("1-1000").join(","), 1000).pages,
    ).toHaveLength(1000);
    expect(
      parsePageRange(" ".repeat(MAX_PDF_RANGE_LENGTH) + "1", 1000).error,
    ).toMatch(/too long/);
  });

  it("selects odd and even physical pages and explains an empty selection", () => {
    expect(selectedPages({ mode: "odd", range: "" }, 5).pages).toEqual([
      1, 3, 5,
    ]);
    expect(selectedPages({ mode: "even", range: "" }, 5).pages).toEqual([2, 4]);
    expect(selectedPages({ mode: "even", range: "" }, 1)).toEqual({
      pages: [],
      error: "This selection contains no pages.",
    });
  });

  it("checks the exact individual limit and accepts an uppercase suffix", () => {
    expect(
      validatePdfFile({ name: "A.PDF", size: MAX_PDF_FILE_BYTES }),
    ).toBeUndefined();
    expect(
      validatePdfFile({ name: "A.PDF", size: MAX_PDF_FILE_BYTES + 1 }),
    ).toMatch(/25 MiB/);
    expect(validatePdfFile({ name: "A.PDF", size: 0 })).toMatch(/empty/);
    expect(validatePdfFile({ name: "a.txt", size: 10 })).toMatch(/PDF/);
  });

  it.each([
    [" ", "merged-document.pdf"],
    [".pdf.pdf", "merged-document.pdf"],
    [" report?.pdf ", "report-.pdf"],
    ["résumé.pdf.PDF. ", "résumé.pdf"],
    ["AUX.report.pdf", "merged-document.pdf"],
    ["COM¹.pdf", "merged-document.pdf"],
    ["folder\\report\u0001.pdf", "folder-report-.pdf"],
  ])("sanitizes %s", (input, output) =>
    expect(safePdfFilename(input)).toBe(output),
  );

  it("limits UTF-8 bytes at a character boundary", () => {
    const filename = safePdfFilename("📄".repeat(100));
    expect(filename).toBe("📄".repeat(59) + ".pdf");
    expect(new TextEncoder().encode(filename).length).toBe(240);
  });

  it("rejects empty inputs, zero-page PDFs, bad selections and inconsistent counts", async () => {
    const bytes = await fixture(2);
    await expect(mergePdfDocuments([], {})).rejects.toThrow(/at least one/);
    await expect(inspectPdf(await fixture(0))).rejects.toThrow(
      /contains no pages/,
    );
    await expect(
      mergePdfDocuments([{ bytes, pageCount: 1, pages: [1], rotation: 0 }], {}),
    ).rejects.toThrow(/page count/);
    await expect(
      mergePdfDocuments([{ bytes, pageCount: 2, pages: [3], rotation: 0 }], {}),
    ).rejects.toThrow(/invalid page/);
    await expect(
      mergePdfDocuments([{ bytes, pageCount: 2, pages: [], rotation: 0 }], {}),
    ).rejects.toThrow(/no pages/);
    await expect(
      mergePdfDocuments(
        [
          {
            bytes,
            pageCount: 2,
            selection: { mode: "range", range: "1,3" },
            rotation: 0,
          },
        ],
        {},
      ),
    ).rejects.toThrow(/between 1 and 2/);
  });

  it("reopens merged bytes and verifies physical page order, dimensions and rotation", async () => {
    const bytes = await fixture(3);
    const out = await mergePdfDocuments(
      [
        {
          bytes,
          pageCount: 3,
          selection: { mode: "range", range: "3,1,2,3" },
          rotation: 0,
        },
        { bytes, pageCount: 3, pages: [2], rotation: 90 },
      ],
      { title: "Fixture title" },
    );
    const pdf = await PDFDocument.load(await out.blob.arrayBuffer());
    expect(out.blob.type).toBe("application/pdf");
    expect(out.pageCount).toBe(4);
    expect(pdf.getPageCount()).toBe(4);
    expect(pdf.getTitle()).toBe("Fixture title");
    expect(
      pdf
        .getPages()
        .map((page) => [
          page.getWidth(),
          page.getHeight(),
          page.getRotation().angle,
        ]),
    ).toEqual([
      [420, 580, 0],
      [400, 600, 0],
      [410, 590, 90],
      [410, 590, 180],
    ]);
  });

  it("honors cancellation before allocating a result", async () => {
    const bytes = await fixture(2);
    const controller = new AbortController();
    controller.abort();
    await expect(
      mergePdfDocuments(
        [{ bytes, pageCount: 2, pages: [1], rotation: 0 }],
        {},
        controller.signal,
      ),
    ).rejects.toMatchObject({ name: "AbortError" });
  });
});
