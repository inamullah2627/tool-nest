import {
  inspectImageDimensions,
  inspectImageFileHeader,
  validateImageFile,
  mimeFor,
  extensionFor,
  type ImageFormat,
} from "@/lib/image/image-compressor";
import { safeSize, type Size } from "@/lib/image/image-cropper";
export type Output = Size & { blob: Blob; name: string };
export type Item = Size & {
  file: File;
  format: ImageFormat;
  thumbnail: Blob;
  result?: Output;
};
export const memory =
  "The browser could not process this image. Free memory or try smaller dimensions.";
async function render(img: ImageBitmap, size: Size, mime: string) {
  const canvas = document.createElement("canvas");
  try {
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error(memory);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, size.width, size.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, mime, 0.94),
    );
    if (!blob) throw Error(memory);
    if (blob.type !== mime)
      throw Error("This browser cannot export the original format.");
    return blob;
  } finally {
    canvas.width = canvas.height = 0;
  }
}
export async function readImage(file: File): Promise<Item> {
  const error = validateImageFile(file);
  if (error) throw Error(error);
  const header = await inspectImageFileHeader(file);
  if (header.error || header.animated || !header.format)
    throw Error("Choose a valid static JPG, PNG or WebP.");
  const size = await inspectImageDimensions(file, header.format);
  if (!size || !safeSize(size))
    throw Error("Check the file header and the 50 MP and 16,384 px limits.");
  const img = await createImageBitmap(file).catch(() => {
    throw Error(
      "Cannot decode this file. Check for damage or free browser memory.",
    );
  });
  try {
    const { width, height } = img;
    const scale = Math.min(1, 480 / Math.max(width, height));
    const thumbnail = await render(
      img,
      {
        width: Math.max(1, Math.round(width * scale)),
        height: Math.max(1, Math.round(height * scale)),
      },
      "image/png",
    );
    return { file, width, height, format: header.format, thumbnail };
  } finally {
    img.close();
  }
}
export async function resize(item: Item, size: Size): Promise<Output> {
  if (!safeSize(size)) throw Error("Invalid dimensions.");
  const img = await createImageBitmap(item.file);
  try {
    const blob = await render(img, size, mimeFor(item.format));
    return {
      ...size,
      blob,
      name:
        item.file.name.replace(/\.[^.]+$/, "") +
        "-resized." +
        extensionFor(item.format),
    };
  } finally {
    img.close();
  }
}
