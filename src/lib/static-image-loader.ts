"use client";

import type { ImageLoaderProps } from "next/image";

const responsiveCovers = new Set([
  "/blog/how-many-pages-is-1000-words.png",
  "/blog/how-to-create-robots-txt-file.png",
  "/blog/how-to-format-json-in-vscode.png",
  "/blog/how-to-reduce-image-size-in-kb.png",
  "/blog/how-to-remove-duplicate-lines.png",
]);

export default function staticImageLoader({ src, width }: ImageLoaderProps) {
  if (!responsiveCovers.has(src)) return src;

  return `${src.slice(0, -4)}-${width}.webp`;
}
