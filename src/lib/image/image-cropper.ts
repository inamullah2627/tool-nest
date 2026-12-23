import { MAX_IMAGE_PIXELS, MAX_IMAGE_SIDE } from "./image-compressor";
export type Size = { width: number; height: number };
export type Box = Size & { x: number; y: number };
export function safeSize({ width: w, height: h }: Size) {
  return (
    [w, h].every((n) => Number.isInteger(n) && n > 0 && n <= MAX_IMAGE_SIDE) &&
    w * h <= MAX_IMAGE_PIXELS
  );
}
export function validBox(b: Box, s: Size) {
  return (
    safeSize(b) &&
    [b.x, b.y].every((n) => Number.isInteger(n) && n >= 0) &&
    b.x + b.width <= s.width &&
    b.y + b.height <= s.height
  );
}
const clamp = (x: number, max: number) =>
  Math.max(0, Math.min(Math.round(x), max));
export function place(b: Box, s: Size): Box {
  return {
    ...b,
    x: clamp(b.x, s.width - b.width),
    y: clamp(b.y, s.height - b.height),
  };
}
export function fit(s: Size, ratio: number, scale = 1): Box {
  const w = Math.min(s.width, s.height * ratio) * scale;
  const width = Math.max(1, Math.round(w)),
    height = Math.max(1, Math.round(w / ratio));
  return place(
    { width, height, x: (s.width - width) / 2, y: (s.height - height) / 2 },
    s,
  );
}
export function drag(
  b: Box,
  s: Size,
  handle: string,
  dx: number,
  dy: number,
  r: number,
) {
  if (handle === "move" || handle === "pan") {
    const sign = handle === "pan" ? -1 : 1;
    return place({ ...b, x: b.x + sign * dx, y: b.y + sign * dy }, s);
  }
  const left = handle.includes("w"),
    top = handle.includes("n");
  const x = left ? b.x + b.width : b.x,
    y = top ? b.y + b.height : b.y;
  const maxW = left ? x : s.width - x,
    maxH = top ? y : s.height - y;
  let width = Math.max(1, clamp(b.width + (left ? -dx : dx), maxW));
  let height = Math.max(1, clamp(b.height + (top ? -dy : dy), maxH));
  if (r) {
    width = Math.max(
      1,
      Math.round(
        Math.min(
          maxW,
          maxH * r,
          Math.abs(dx) >= Math.abs(dy) * r ? width : height * r,
        ),
      ),
    );
    height = Math.max(1, Math.min(maxH, Math.round(width / r)));
  }
  return { x: left ? x - width : x, y: top ? y - height : y, width, height };
}
export function oriented(s: Size, turn: number) {
  return turn % 2
    ? { width: s.height, height: s.width }
    : { width: s.width, height: s.height };
}
export function paint(
  canvas: HTMLCanvasElement,
  img: ImageBitmap,
  turn: number,
  b: Box,
  circle: boolean,
  scale = 1,
) {
  const size = oriented(img, turn);
  if (!validBox(b, size) || (circle && b.width !== b.height))
    throw Error("Choose a valid area inside the image.");
  canvas.width = Math.max(1, Math.round(b.width * scale));
  canvas.height = Math.max(1, Math.round(b.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable. Try a smaller image.");
  ctx.scale(canvas.width / b.width, canvas.height / b.height);
  if (circle) {
    const radius = b.width / 2;
    ctx.beginPath();
    ctx.arc(radius, radius, radius, 0, 2 * Math.PI);
    ctx.clip();
  }
  ctx.translate(size.width / 2 - b.x, size.height / 2 - b.y);
  ctx.rotate((turn * Math.PI) / 2);
  ctx.drawImage(img, -img.width / 2, -img.height / 2);
}
