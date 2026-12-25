export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
export const MAX_IMAGE_FILES = 20;
export const MAX_IMAGE_PIXELS = 50_000_000;
export const MAX_IMAGE_SIDE = 16_384;

export type ImageFormat = "jpeg" | "png" | "webp";
export type OutputFormat = "keep" | ImageFormat;

export interface CompressionSettings {
  outputFormat: OutputFormat;
  quality: number;
  mode: "quality" | "target";
  targetBytes: number;
  resize: boolean;
  width: number;
  height: number;
  preserveAspectRatio: boolean;
  preventUpscale: boolean;
  preventLargerOutput: boolean;
  backgroundColor: string;
  suffix: string;
}

export interface ImageHeader {
  format?: ImageFormat;
  animated: boolean;
  error?: string;
}

export interface CompressionResult {
  blob: Blob;
  width: number;
  height: number;
  format: ImageFormat;
  retainedOriginal: boolean;
  targetReached: boolean;
}

const JPEG = [0xff, 0xd8, 0xff];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function startsWith(bytes: Uint8Array, signature: number[]) {
  return signature.every((value, index) => bytes[index] === value);
}

function ascii(bytes: Uint8Array, start: number, length: number) {
  return String.fromCharCode(...bytes.slice(start, start + length));
}

export function inspectImageHeader(bytes: Uint8Array): ImageHeader {
  if (startsWith(bytes, JPEG)) return { format: "jpeg", animated: false };
  if (startsWith(bytes, PNG)) {
    return {
      format: "png",
      animated: ascii(bytes, 0, Math.min(bytes.length, 1024)).includes("acTL"),
    };
  }
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") {
    let animated = false;
    for (let index = 12; index + 8 <= bytes.length;) {
      const type = ascii(bytes, index, 4);
      const size =
        bytes[index + 4] |
        (bytes[index + 5] << 8) |
        (bytes[index + 6] << 16) |
        (bytes[index + 7] << 24);
      if (type === "ANIM") animated = true;
      if (type === "VP8X" && index + 8 < bytes.length)
        animated ||= Boolean(bytes[index + 8] & 0x02);
      index += 8 + Math.max(0, size) + (size % 2);
    }
    return { format: "webp", animated };
  }
  if (ascii(bytes, 0, 3) === "GIF")
    return {
      animated: true,
      error:
        "GIF files are not supported. Animated images are never flattened silently.",
    };
  return {
    animated: false,
    error: "Unsupported or corrupted file. Choose a JPG, PNG or WebP image.",
  };
}

export async function inspectImageFileHeader(file: Blob): Promise<ImageHeader> {
  const initial = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const basic = inspectImageHeader(initial);
  if (basic.format === "png") {
    let offset = 8;
    while (offset + 12 <= file.size) {
      const header = new Uint8Array(
        await file.slice(offset, offset + 8).arrayBuffer(),
      );
      if (header.length < 8) break;
      const view = new DataView(
        header.buffer,
        header.byteOffset,
        header.byteLength,
      );
      const length = view.getUint32(0, false);
      const type = ascii(header, 4, 4);
      if (type === "acTL") return { format: "png", animated: true };
      if (type === "IDAT" || type === "IEND") break;
      const next = offset + 12 + length;
      if (!Number.isSafeInteger(next) || next <= offset || next > file.size)
        break;
      offset = next;
    }
    return { format: "png", animated: false };
  }
  if (basic.format === "webp") {
    let offset = 12;
    while (offset + 8 <= file.size) {
      const header = new Uint8Array(
        await file.slice(offset, offset + 9).arrayBuffer(),
      );
      if (header.length < 8) break;
      const type = ascii(header, 0, 4);
      const view = new DataView(
        header.buffer,
        header.byteOffset,
        header.byteLength,
      );
      const size = view.getUint32(4, true);
      if (type === "ANIM" || (type === "VP8X" && Boolean(header[8] & 0x02)))
        return { format: "webp", animated: true };
      const next = offset + 8 + size + (size % 2);
      if (!Number.isSafeInteger(next) || next <= offset || next > file.size)
        break;
      offset = next;
    }
    return { format: "webp", animated: false };
  }
  return basic;
}

// Read container dimensions without allocating a decoded bitmap.
export async function inspectImageDimensions(file: Blob, format: ImageFormat) {
  const bytes = new Uint8Array(await file.slice(0, 30).arrayBuffer());
  const view = new DataView(bytes.buffer);
  if (format === "png" && bytes.length >= 29 && ascii(bytes, 12, 4) === "IHDR") {
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  if (format === "webp" && bytes.length >= 25) {
    const chunk = ascii(bytes, 12, 4);
    if (chunk === "VP8X" && bytes.length >= 30) {
      return {
        width: 1 + bytes[24] + bytes[25] * 256 + bytes[26] * 65_536,
        height: 1 + bytes[27] + bytes[28] * 256 + bytes[29] * 65_536,
      };
    }
    if (chunk === "VP8L" && bytes[20] === 0x2f) {
      const bits = view.getUint32(21, true);
      return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
    }
    if (chunk === "VP8 " && bytes.length >= 30 && bytes[23] === 0x9d && bytes[24] === 1 && bytes[25] === 0x2a) {
      return { width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
    }
  }
  if (format === "jpeg") {
    // Jump over metadata segments. Bound header work even for malformed files.
    let offset = 2;
    for (let segments = 0; segments < 512 && offset + 4 <= file.size; segments += 1) {
      const header = new Uint8Array(await file.slice(offset, offset + 9).arrayBuffer());
      const marker = header[1];
      if (header[0] !== 0xff || marker === 0xda || marker === 0xd9) break;
      if (marker === 0xff) {
        offset += 1;
        continue;
      }
      const length = header[2] * 256 + header[3];
      if (length < 2 || offset + 2 + length > file.size) break;
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker) && length >= 8 && header.length >= 9) {
        return { width: header[7] * 256 + header[8], height: header[5] * 256 + header[6] };
      }
      offset += 2 + length;
    }
  }
  return null;
}

export function validateImageFile(file: Pick<File, "name" | "size">) {
  if (file.size <= 0) return "The selected file is empty.";
  if (file.size > MAX_IMAGE_BYTES)
    return "Each image must be 20 MiB or smaller.";
  if (!/\.(?:jpe?g|png|webp)$/i.test(file.name))
    return "Choose a JPG, JPEG, PNG or WebP image.";
  return undefined;
}

export function calculateOutputDimensions(
  originalWidth: number,
  originalHeight: number,
  settings: Pick<
    CompressionSettings,
    "resize" | "width" | "height" | "preserveAspectRatio" | "preventUpscale"
  >,
) {
  if (!settings.resize) return { width: originalWidth, height: originalHeight };
  let width = Math.max(1, Math.round(settings.width || originalWidth));
  let height = Math.max(1, Math.round(settings.height || originalHeight));
  if (settings.preserveAspectRatio) {
    const scale = Math.min(width / originalWidth, height / originalHeight);
    const safeScale = settings.preventUpscale ? Math.min(scale, 1) : scale;
    width = Math.max(1, Math.round(originalWidth * safeScale));
    height = Math.max(1, Math.round(originalHeight * safeScale));
  } else if (settings.preventUpscale) {
    width = Math.min(width, originalWidth);
    height = Math.min(height, originalHeight);
  }
  return { width, height };
}

export function mimeFor(format: ImageFormat) {
  return `image/${format}`;
}

export function extensionFor(format: ImageFormat) {
  return format === "jpeg" ? "jpg" : format;
}

export function outputFilename(
  name: string,
  suffix: string,
  format: ImageFormat,
) {
  const stem = name.replace(/\.[^.]+$/, "") || "image";
  const safeSuffix = suffix.replace(/[\\/:*?"<>|]/g, "");
  return `${stem}${safeSuffix}.${extensionFor(format)}`;
}

export function reductionPercent(original: number, output: number) {
  if (original <= 0) return 0;
  return ((original - output) / original) * 100;
}

export function batchReduction(
  items: Array<{ original: number; output: number }>,
) {
  const original = items.reduce((sum, item) => sum + item.original, 0);
  const output = items.reduce((sum, item) => sum + item.output, 0);
  return {
    original,
    output,
    saved: original - output,
    percent: reductionPercent(original, output),
  };
}

export function shouldRetainOriginal(
  originalBytes: number,
  outputBytes: number,
  sameFormat: boolean,
  sameDimensions: boolean,
) {
  return sameFormat && sameDimensions && outputBytes >= originalBytes;
}

export function targetReachedForBlob(
  blob: Pick<Blob, "size">,
  targetBytes: number,
) {
  return targetBytes > 0 && blob.size <= targetBytes;
}

export function finalizeEncodedBlob(
  original: Blob,
  encoded: Blob,
  options: {
    preventLargerOutput: boolean;
    sameFormat: boolean;
    sameDimensions: boolean;
    targetBytes?: number;
  },
) {
  const retainedOriginal =
    options.preventLargerOutput &&
    shouldRetainOriginal(
      original.size,
      encoded.size,
      options.sameFormat,
      options.sameDimensions,
    );
  const blob = retainedOriginal ? original : encoded;
  return {
    blob,
    retainedOriginal,
    targetReached:
      options.targetBytes === undefined
        ? true
        : targetReachedForBlob(blob, options.targetBytes),
  };
}

interface EncodedCandidate {
  blob: Blob;
  quality: number;
}

export function selectTargetCandidate(
  candidates: EncodedCandidate[],
  targetBytes: number,
) {
  const withinTarget = candidates
    .filter((candidate) => candidate.blob.size <= targetBytes)
    .sort((a, b) => b.quality - a.quality || b.blob.size - a.blob.size);
  if (withinTarget.length) return withinTarget[0];
  return [...candidates].sort(
    (a, b) => a.blob.size - b.blob.size || b.quality - a.quality,
  )[0];
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality?: number,
) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob || blob.type.toLowerCase() !== mime)
          reject(new Error(`This browser cannot encode ${mime}.`));
        else resolve(blob);
      },
      mime,
      quality,
    );
  });
}

export async function compressDecodedImage(
  file: File,
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  sourceFormat: ImageFormat,
  settings: CompressionSettings,
  signal?: AbortSignal,
): Promise<CompressionResult> {
  signal?.throwIfAborted();
  if (
    sourceWidth * sourceHeight > MAX_IMAGE_PIXELS ||
    sourceWidth > MAX_IMAGE_SIDE ||
    sourceHeight > MAX_IMAGE_SIDE
  )
    throw new Error(
      "Decoded image dimensions exceed the 50 megapixel or 16,384 px safety limit.",
    );
  const { width, height } = calculateOutputDimensions(
    sourceWidth,
    sourceHeight,
    settings,
  );
  if (
    width * height > MAX_IMAGE_PIXELS ||
    width > MAX_IMAGE_SIDE ||
    height > MAX_IMAGE_SIDE
  )
    throw new Error(
      "Output dimensions exceed the 50 megapixel or 16,384 px safety limit.",
    );
  const format =
    settings.outputFormat === "keep" ? sourceFormat : settings.outputFormat;
  const canvas = document.createElement("canvas");
  try {
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { alpha: format !== "jpeg" });
    if (!context) throw new Error("Canvas is unavailable in this browser.");
    if (format === "jpeg") {
      context.fillStyle = settings.backgroundColor || "#ffffff";
      context.fillRect(0, 0, width, height);
    }
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(source, 0, 0, width, height);
    signal?.throwIfAborted();
    const mime = mimeFor(format);
    let blob: Blob;
    if (
      format !== "png" &&
      settings.mode === "target" &&
      settings.targetBytes > 0
    ) {
      let low = 0.1;
      let high = Math.max(low, settings.quality / 100);
      const candidates: EncodedCandidate[] = [
        { blob: await canvasToBlob(canvas, mime, high), quality: high },
      ];
      for (let iteration = 0; iteration < 7; iteration += 1) {
        signal?.throwIfAborted();
        const quality = (low + high) / 2;
        const candidate = await canvasToBlob(canvas, mime, quality);
        candidates.push({ blob: candidate, quality });
        if (candidate.size <= settings.targetBytes) low = quality;
        else high = quality;
      }
      if (
        !candidates.some(
          (candidate) => candidate.blob.size <= settings.targetBytes,
        )
      ) {
        signal?.throwIfAborted();
        candidates.push({
          blob: await canvasToBlob(canvas, mime, 0.1),
          quality: 0.1,
        });
      }
      blob = selectTargetCandidate(candidates, settings.targetBytes).blob;
    } else {
      blob = await canvasToBlob(
        canvas,
        mime,
        format === "png" ? undefined : settings.quality / 100,
      );
    }
    const sameDimensions = width === sourceWidth && height === sourceHeight;
    const finalized = finalizeEncodedBlob(file, blob, {
      preventLargerOutput: settings.preventLargerOutput,
      sameFormat: format === sourceFormat,
      sameDimensions,
      targetBytes:
        settings.mode === "target" && settings.targetBytes > 0
          ? settings.targetBytes
          : undefined,
    });
    blob = finalized.blob;
    const { retainedOriginal, targetReached } = finalized;
    return { blob, width, height, format, retainedOriginal, targetReached };
  } finally {
    canvas.width = 1;
    canvas.height = 1;
  }
}
