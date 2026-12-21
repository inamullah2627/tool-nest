export const MAX_PDF_FILE_BYTES = 25 * 1024 * 1024;
export const MAX_PDF_BATCH_BYTES = 100 * 1024 * 1024;
export const MAX_PDF_FILES = 20;
export const MAX_PDF_PAGES = 3_000;
export const MAX_PDF_DOCUMENT_PAGES = 1_000;
// Allows an explicit list of every supported page, with room for whitespace and ranges.
export const MAX_PDF_RANGE_LENGTH = MAX_PDF_DOCUMENT_PAGES * 32;

export type PageMode = "all" | "range" | "odd" | "even";
export interface PdfSelection {
  mode: PageMode;
  range: string;
}
export type PdfMergeInput = {
  bytes: ArrayBuffer;
  pageCount: number;
  rotation: number;
} & (
  | { selection: PdfSelection; pages?: never }
  | { pages: readonly number[]; selection?: never }
);
export interface PdfMetadata {
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string;
}

export function validatePdfFile(file: Pick<File, "name" | "size">, maxBytes = MAX_PDF_FILE_BYTES) {
  if (!file.size) return "The file is empty.";
  if (file.size > maxBytes)
    return `Each PDF must be ${maxBytes / 1048576} MiB or smaller.`;
  if (!/\.pdf$/i.test(file.name)) return "Choose a PDF file.";
}

export function parsePageRange(text: string, pageCount: number) {
  const result: number[] = [];
  if (
    !Number.isSafeInteger(pageCount) ||
    pageCount < 1 ||
    pageCount > MAX_PDF_DOCUMENT_PAGES
  )
    return { pages: result, error: "This PDF has an unsupported page count." };
  if (text.length > MAX_PDF_RANGE_LENGTH)
    return {
      pages: result,
      error: "The page range is too long. Shorten it using inclusive ranges.",
    };
  if (!text.trim()) return { pages: result, error: "Enter a page range." };
  // Track the next unselected page so overlapping tokens do not re-expand selected pages.
  const next = Array.from({ length: pageCount + 2 }, (_, index) => index);
  const unselected = (page: number) => {
    while (next[page] !== page) {
      next[page] = next[next[page]];
      page = next[page];
    }
    return page;
  };
  for (const token of text.split(",")) {
    const part = token.trim();
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match)
      return { pages: [], error: `Invalid range: ${part || "empty value"}.` };
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || end < start || end > pageCount)
      return {
        pages: [],
        error: `Pages must be between 1 and ${pageCount}, with range starts before ends.`,
      };
    for (let page = unselected(start); page <= end; page = next[page]) {
      result.push(page);
      next[page] = unselected(page + 1);
    }
  }
  return { pages: result };
}

export function selectedPages(selection: PdfSelection, pageCount: number) {
  if (
    !Number.isSafeInteger(pageCount) ||
    pageCount < 0 ||
    pageCount > MAX_PDF_DOCUMENT_PAGES
  )
    return { pages: [], error: "This PDF has an unsupported page count." };
  if (selection.mode === "range")
    return parsePageRange(selection.range, pageCount);
  const pages = Array.from(
    { length: pageCount },
    (_, index) => index + 1,
  ).filter(
    (page) =>
      selection.mode === "all" ||
      (selection.mode === "odd" ? page % 2 === 1 : page % 2 === 0),
  );
  return pages.length
    ? { pages }
    : { pages, error: "This selection contains no pages." };
}

export function safePdfFilename(value: string) {
  let stem = value
    .trim()
    .replace(/[\\/:*?"<>|\u0000-\u001f\u007f-\u009f]/g, "-")
    .replace(/[.\s]+$/u, "")
    .replace(/(?:\.pdf[.\s]*)+$/iu, "")
    .replace(/[.\s]+$/u, "");
  const reserved = /^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])\s*(?:\.|$)/iu;
  // Keep the full filename below common 255-byte component limits, including UTF-8 names.
  const encoder = new TextEncoder();
  let limited = "",
    size = 0;
  for (const character of stem) {
    size += encoder.encode(character).byteLength;
    if (size > 236) break;
    limited += character;
  }
  stem = limited.replace(/(?:\.pdf[.\s]*)+$/iu, "").replace(/[.\s]+$/u, "");
  return `${stem && !reserved.test(stem) ? stem : "merged-document"}.pdf`;
}

export async function inspectPdf(bytes: ArrayBuffer) {
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
  const pages = pdf.getPageCount();
  if (!pages) throw new Error("The PDF contains no pages.");
  return pages;
}

export async function mergePdfDocuments(
  inputs: PdfMergeInput[],
  metadata: PdfMetadata,
  signal?: AbortSignal,
) {
  if (!inputs.length) throw new Error("Add at least one source PDF.");
  signal?.throwIfAborted();
  const { PDFDocument, degrees } = await import("pdf-lib");
  const output = await PDFDocument.create();
  for (const input of inputs) {
    signal?.throwIfAborted();
    const source = await PDFDocument.load(input.bytes, {
      updateMetadata: false,
    });
    signal?.throwIfAborted();
    const sourceCount = source.getPageCount();
    if (
      !sourceCount ||
      sourceCount !== input.pageCount ||
      sourceCount > MAX_PDF_DOCUMENT_PAGES
    )
      throw new Error(
        "The source PDF has an unexpected or unsupported page count.",
      );
    const chosen = input.selection
      ? selectedPages(input.selection, sourceCount)
      : { pages: input.pages };
    if ("error" in chosen && chosen.error) throw new Error(chosen.error);
    if (
      !chosen.pages.length ||
      chosen.pages.some(
        (page) => !Number.isInteger(page) || page < 1 || page > sourceCount,
      )
    )
      throw new Error(
        "The PDF selection contains no pages or an invalid page number.",
      );
    const pages = await output.copyPages(
      source,
      chosen.pages.map((page) => page - 1),
    );
    for (const page of pages) {
      signal?.throwIfAborted();
      if (input.rotation)
        page.setRotation(
          degrees((page.getRotation().angle + input.rotation + 360) % 360),
        );
      output.addPage(page);
    }
  }
  if (metadata.title?.trim()) output.setTitle(metadata.title.trim());
  if (metadata.author?.trim()) output.setAuthor(metadata.author.trim());
  if (metadata.subject?.trim()) output.setSubject(metadata.subject.trim());
  if (metadata.keywords?.trim())
    output.setKeywords(
      metadata.keywords
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    );
  output.setProducer("SpiffyTool PDF Merger");
  signal?.throwIfAborted();
  const pageCount = output.getPageCount();
  if (!pageCount) throw new Error("The merge produced no pages.");
  const bytes = await output.save({
    useObjectStreams: true,
    addDefaultPage: false,
  });
  signal?.throwIfAborted();
  return {
    blob: new Blob([bytes as BlobPart], { type: "application/pdf" }),
    pageCount,
  };
}
