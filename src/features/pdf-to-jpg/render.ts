import type { PDFDocumentProxy } from "pdfjs-dist";
import { imageSize, withDensity } from "@/lib/pdf/pdf-to-jpg";
export async function renderJpeg(
  pdf: PDFDocumentProxy,
  number: number,
  dpi: number,
  quality: number,
  signal: AbortSignal,
) {
  const page = await pdf.getPage(number);
  signal.throwIfAborted();
  const viewport = page.getViewport({ scale: dpi / 72 });
  const dimensions = imageSize(viewport.width, viewport.height);
  const canvas = document.createElement("canvas");
  Object.assign(canvas, dimensions);
  try {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Canvas unavailable");
    const task = page.render({
      canvas,
      canvasContext: ctx,
      viewport,
      background: "#fff",
    });
    const cancel = () => task.cancel();
    signal.addEventListener("abort", cancel);
    try {
      await task.promise;
    } finally {
      signal.removeEventListener("abort", cancel);
    }
    signal.throwIfAborted();
    const jpeg = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) =>
          blob?.type === "image/jpeg"
            ? resolve(blob)
            : reject(Error("JPEG encoding failed")),
        "image/jpeg",
        quality / 100,
      ),
    );
    const bytes = withDensity(new Uint8Array(await jpeg.arrayBuffer()), dpi);
    return { ...dimensions, blob: new Blob([bytes], { type: "image/jpeg" }) };
  } finally {
    canvas.width = canvas.height = 0;
    page.cleanup();
  }
}
