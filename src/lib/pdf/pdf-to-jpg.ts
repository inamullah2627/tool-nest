import { safePdfFilename, validatePdfFile } from "./pdf-merger";
export const maxPages = 200;
export const resolutions = [72, 150, 300] as const;
export function validateSource(file: Pick<File, "size" | "name">) {
  return validatePdfFile(file, 50 * 1024 * 1024);
}
export function pageFilename(file: string, page: number) {
  return (
    safePdfFilename(file).slice(0, -4) +
    "-page-" +
    String(page).padStart(3, "0") +
    ".jpg"
  );
}
export function imageSize(width: number, height: number) {
  const w = Math.max(1, Math.round(width)),
    h = Math.max(1, Math.round(height));
  if (!(width > 0 && height > 0) || w > 8192 || h > 8192 || w * h > 16000000)
    throw Error("Page too large. Try a lower DPI.");
  return { width: w, height: h };
}
// Canvas encoders often write 96 DPI. Set JFIF density to the requested print resolution.
export function withDensity(bytes: Uint8Array, dpi: number) {
  const data = bytes.slice();
  if (
    data[2] === 255 &&
    data[3] === 224 &&
    data.length >= 20 &&
    String.fromCharCode(...data.slice(6, 11)) === "JFIF\0"
  ) {
    data[13] = 1;
    const view = new DataView(data.buffer);
    view.setUint16(14, dpi);
    view.setUint16(16, dpi);
  }
  return data;
}
