import { describe, expect, it } from "vitest";
import { unzipSync } from "fflate";
import { createImageZip, safeZipEntryName } from "./image-zip";

describe("image ZIP utilities", () => {
  it.each([
    ["../photo.jpg", "photo.jpg"],
    ["C:\\\\private\\photo.jpg", "private-photo.jpg"],
    ["folder/photo.jpg", "folder-photo.jpg"],
    ["\u0000\u0007.jpg", "image.jpg"],
    ["", "image"],
    ["résumé.webp", "résumé.webp"],
  ])("flattens unsafe entry name %j", (input, expected) => {
    expect(safeZipEntryName(input)).toBe(expected);
  });

  it("resolves collisions after sanitization and preserves bytes", async () => {
    const zip = await createImageZip([
      { name: "folder/photo.jpg", blob: new Blob([Uint8Array.of(1, 2)]) },
      { name: "folder\\photo.jpg", blob: new Blob([Uint8Array.of(3, 4, 5)]) },
      { name: "画像.png", blob: new Blob([Uint8Array.of(6)]) },
    ]);
    const entries = unzipSync(new Uint8Array(await zip.arrayBuffer()));
    expect(Object.keys(entries)).toEqual([
      "folder-photo.jpg",
      "folder-photo-2.jpg",
      "画像.png",
    ]);
    expect([...entries["folder-photo.jpg"]]).toEqual([1, 2]);
    expect([...entries["folder-photo-2.jpg"]]).toEqual([3, 4, 5]);
  });
});
