export const MAX_HTML_FILE_BYTES = 2 * 1024 * 1024;

export function getHtmlMetrics(text: string) {
  return {
    lines: text ? text.split("\n").length : 0,
    characters: text.length,
    bytes: new TextEncoder().encode(text).length,
  };
}

export function getSizeReduction(input: string, output: string) {
  const inputBytes = getHtmlMetrics(input).bytes;
  const outputBytes = getHtmlMetrics(output).bytes;
  return inputBytes > 0 && outputBytes < inputBytes
    ? ((inputBytes - outputBytes) / inputBytes) * 100
    : 0;
}

export function validateHtmlFile(file: Pick<File, "name" | "type" | "size">) {
  const extensionAllowed = /\.html?$/iu.test(file.name);
  const mimeAllowed =
    !file.type ||
    file.type === "text/html" ||
    file.type === "application/xhtml+xml";
  if (!extensionAllowed || !mimeAllowed)
    return "Unsupported file. Choose an .html or .htm file.";
  if (file.size > MAX_HTML_FILE_BYTES)
    return "This file exceeds the 2 MiB (2,097,152 UTF-8 bytes) size limit. Choose a smaller HTML file.";
  return null;
}
