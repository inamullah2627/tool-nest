import { zipSync } from "fflate";

const MAX_ZIP_NAME_LENGTH = 180;

export function safeZipEntryName(name: string) {
  const leaf = name
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[\\/]+/g, "-")
    .replace(/^[a-z]:/i, "")
    .trim();
  const dot = leaf.lastIndexOf(".");
  const extension = dot >= 0 ? leaf.slice(dot).replace(/[^.a-z0-9]/gi, "") : "";
  const stem =
    (dot >= 0 ? leaf.slice(0, dot) : leaf)
      .replace(/\.\.+/g, ".")
      .replace(/^[-. ]+|[-. ]+$/g, "") || "image";
  return `${stem.slice(0, Math.max(1, MAX_ZIP_NAME_LENGTH - extension.length))}${extension}`;
}

export async function createImageZip(
  files: Array<{ name: string; blob: Blob }>,
) {
  const entries: Record<string, Uint8Array> = {};
  for (const file of files) {
    const safeName = safeZipEntryName(file.name);
    let name = safeName;
    let index = 2;
    while (entries[name]) {
      const dot = safeName.lastIndexOf(".");
      name =
        dot < 0
          ? `${safeName}-${index}`
          : `${safeName.slice(0, dot)}-${index}${safeName.slice(dot)}`;
      index += 1;
    }
    entries[name] = new Uint8Array(await file.blob.arrayBuffer());
  }
  return new Blob([zipSync(entries, { level: 0 }) as BlobPart], {
    type: "application/zip",
  });
}
