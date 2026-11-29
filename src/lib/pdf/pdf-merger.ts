export const MAX_PDF_FILE_BYTES = 25 * 1024 * 1024;
export const MAX_PDF_BATCH_BYTES = 100 * 1024 * 1024;
export const MAX_PDF_FILES = 20;
export const MAX_PDF_PAGES = 3_000;

export type PageMode = "all" | "range" | "odd" | "even";
export interface PdfSelection { mode: PageMode; range: string }
export interface PdfMergeInput { bytes: ArrayBuffer; pageCount: number; selection: PdfSelection; rotation: number }
export interface PdfMetadata { title?: string; author?: string; subject?: string; keywords?: string }

export function validatePdfFile(file: Pick<File, "name" | "size">) {
  if (!file.size) return "The file is empty.";
  if (file.size > MAX_PDF_FILE_BYTES) return "Each PDF must be 25 MB or smaller.";
  if (!/\.pdf$/i.test(file.name)) return "Choose a PDF file.";
}

export function parsePageRange(text: string, pageCount: number) {
  const result: number[] = [];
  const seen = new Set<number>();
  if (!text.trim()) return { pages: result, error: "Enter a page range." };
  for (const token of text.split(",")) {
    const part = token.trim();
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(part);
    if (!match) return { pages: [], error: `Invalid range: ${part || "empty value"}.` };
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (start < 1 || end < start || end > pageCount)
      return { pages: [], error: `Pages must be between 1 and ${pageCount}, with range starts before ends.` };
    for (let page = start; page <= end; page += 1)
      if (!seen.has(page)) { seen.add(page); result.push(page); }
  }
  return { pages: result };
}

export function selectedPages(selection: PdfSelection, pageCount: number) {
  if (selection.mode === "range") return parsePageRange(selection.range, pageCount);
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
    (page) => selection.mode === "all" || (selection.mode === "odd" ? page % 2 === 1 : page % 2 === 0),
  );
  return pages.length ? { pages } : { pages, error: "This selection contains no pages." };
}

export function safePdfFilename(value: string) {
  const clean = value.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-").replace(/\.pdf$/i, "");
  return `${clean || "merged-document"}.pdf`;
}

export async function inspectPdf(bytes: ArrayBuffer) {
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
  return pdf.getPageCount();
}

export async function mergePdfDocuments(
  inputs: PdfMergeInput[], metadata: PdfMetadata, signal?: AbortSignal,
) {
  const { PDFDocument, degrees } = await import("pdf-lib");
  const output = await PDFDocument.create();
  let pageCount = 0;
  for (const input of inputs) {
    signal?.throwIfAborted();
    const source = await PDFDocument.load(input.bytes, { updateMetadata: false });
    const chosen = selectedPages(input.selection, input.pageCount);
    if (chosen.error) throw new Error(chosen.error);
    const pages = await output.copyPages(source, chosen.pages.map((page) => page - 1));
    for (const page of pages) {
      signal?.throwIfAborted();
      if (input.rotation) page.setRotation(degrees((page.getRotation().angle + input.rotation + 360) % 360));
      output.addPage(page); pageCount += 1;
    }
  }
  if (metadata.title?.trim()) output.setTitle(metadata.title.trim());
  if (metadata.author?.trim()) output.setAuthor(metadata.author.trim());
  if (metadata.subject?.trim()) output.setSubject(metadata.subject.trim());
  if (metadata.keywords?.trim()) output.setKeywords(metadata.keywords.split(",").map((item) => item.trim()).filter(Boolean));
  output.setProducer("ToolNest PDF Merger");
  const bytes = await output.save({ useObjectStreams: true });
  return { blob: new Blob([bytes as BlobPart], { type: "application/pdf" }), pageCount };
}
