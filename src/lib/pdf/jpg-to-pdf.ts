import {
  inspectImageDimensions,
  inspectImageFileHeader,
  validateImageFile,
  MAX_IMAGE_PIXELS,
  MAX_IMAGE_SIDE,
} from "../image/image-compressor";

export const options = {
  "Page size": ["A4", "Fit to image", "A3", "Letter", "Legal"],
  Orientation: ["Portrait", "Landscape"],
  Margins: ["None", "6 mm", "12 mm", "20 mm"],
  "Image fit": ["Fit entire image", "Fill and crop"],
  "JPEG quality": ["High", "Medium", "Low"],
} as const;
export type Settings = {
  [K in keyof typeof options]: (typeof options)[K][number];
};
export const defaults: Settings = {
  "Page size": "A4",
  Orientation: "Portrait",
  Margins: "None",
  "Image fit": "Fit entire image",
  "JPEG quality": "High",
};
const paper = {
  A4: [595.28, 841.89],
  A3: [841.89, 1190.55],
  Letter: [612, 792],
  Legal: [612, 1008],
};
export function layout(w: number, h: number, s: Settings) {
  const margin = ((parseInt(s.Margins) || 0) * 72) / 25.4;
  const size = s["Page size"];
  if (size === "Fit to image") {
    // Use 96 pixels per inch and stay within the standard PDF page limit.
    const scale = Math.min(0.75, (14400 - 2 * margin) / Math.max(w, h));
    return {
      width: w * scale + 2 * margin,
      height: h * scale + 2 * margin,
      margin,
      scale,
    };
  }
  const [short, long] = paper[size];
  const [width, height] =
    s.Orientation === "Portrait" ? [short, long] : [long, short];
  const fit = s["Image fit"] === "Fill and crop" ? Math.max : Math.min;
  return {
    width,
    height,
    margin,
    scale: fit((width - 2 * margin) / w, (height - 2 * margin) / h),
  };
}

export async function checkJpeg(file: File) {
  if (!/\.jpe?g$/i.test(file.name)) throw Error("Choose a JPG or JPEG file.");
  const error = validateImageFile(file);
  if (error) throw Error(error);
  const header = await inspectImageFileHeader(file);
  if (header.format !== "jpeg" || header.error)
    throw Error("Invalid JPEG data.");
  const d = await inspectImageDimensions(file, "jpeg");
  if (!d || !d.width || !d.height) throw Error("Unreadable JPEG dimensions.");
  if (
    d.width * d.height > MAX_IMAGE_PIXELS ||
    Math.max(d.width, d.height) > MAX_IMAGE_SIDE
  )
    throw Error(
      "Reduce the image to 50 MP and 16,384 pixels per side or less.",
    );
}

export async function assemblePdf(
  images: readonly { file: File; rotation: number }[],
  settings: Settings,
  encode: (
    file: File,
    rotation: number,
    quality: number,
  ) => Promise<Uint8Array>,
  progress: (done: number) => void,
  signal: AbortSignal,
) {
  const {
    PDFDocument,
    clip,
    endPath,
    rectangle,
    pushGraphicsState,
    popGraphicsState,
  } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const quality = { High: 0.95, Medium: 0.8, Low: 0.6 }[
    settings["JPEG quality"]
  ];
  for (const [index, item] of images.entries()) {
    signal.throwIfAborted();
    const bytes = await encode(item.file, item.rotation, quality);
    signal.throwIfAborted();
    const image = await pdf.embedJpg(bytes);
    const { width, height, margin, scale } = layout(
      image.width,
      image.height,
      settings,
    );
    const page = pdf.addPage([width, height]);
    const drawn = image.scale(scale);
    page.pushOperators(
      pushGraphicsState(),
      rectangle(margin, margin, width - 2 * margin, height - 2 * margin),
      clip(),
      endPath(),
    );
    page.drawImage(image, {
      ...drawn,
      x: (width - drawn.width) / 2,
      y: (height - drawn.height) / 2,
    });
    page.pushOperators(popGraphicsState());
    progress(index + 1);
  }
  return pdf.save();
}
