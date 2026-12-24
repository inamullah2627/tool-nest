import { safeSize, type Size } from "./image-cropper";
export const batchLimit = 100 * 1024 * 1024;
export type Settings = {
  mode: "pixels" | "percentage";
  axis: keyof Size;
  locked: boolean;
  width: string;
  height: string;
  percent: string;
};
export function initial(size: Size): Settings {
  return {
    mode: "pixels",
    axis: "width",
    locked: true,
    width: String(size.width),
    height: String(size.height),
    percent: "100",
  };
}
export function dimensions(source: Size, s: Settings): Size | null {
  let width = Number(s.width),
    height = Number(s.height);
  if (s.mode === "percentage") {
    const factor = Number(s.percent) / 100;
    width = Math.round(source.width * factor);
    height = Math.round(source.height * factor);
  } else if (s.locked) {
    if (s.axis === "width")
      height = Math.round((source.height * width) / source.width);
    else width = Math.round((source.width * height) / source.height);
  }
  return safeSize({ width, height }) ? { width, height } : null;
}
