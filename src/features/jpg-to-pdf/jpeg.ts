// Decode one photo at a time. Browser decoding applies camera EXIF orientation.
async function render<T>(
  file: File,
  rotation: number,
  limit: number,
  read: (canvas: HTMLCanvasElement) => Promise<T>,
) {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  const canvas = document.createElement("canvas");
  try {
    const scale = Math.min(1, limit / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale)),
      h = Math.max(1, Math.round(bitmap.height * scale));
    canvas.width = rotation % 180 ? h : w;
    canvas.height = rotation % 180 ? w : h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Canvas unavailable");
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.drawImage(bitmap, -w / 2, -h / 2, w, h);
    return await read(canvas);
  } finally {
    bitmap.close();
    canvas.width = canvas.height = 0;
  }
}
export function thumbnail(file: File) {
  return render(file, 0, 180, async (canvas) =>
    canvas.toDataURL("image/jpeg", 0.8),
  );
}
export function encode(file: File, rotation: number, quality: number) {
  return render(file, rotation, Infinity, async (canvas) => {
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (value) => (value ? resolve(value) : reject(Error("Encoding failed"))),
        "image/jpeg",
        quality,
      ),
    );
    return new Uint8Array(await blob.arrayBuffer());
  });
}
