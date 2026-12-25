export const MAX_CSS_FILE_BYTES = 2 * 1024 * 1024;

export interface CssMetrics {
  lines: number;
  characters: number;
  bytes: number;
}

export interface CompressionMetrics {
  inputBytes: number;
  outputBytes: number;
  bytesSaved: number;
  percentage: number;
}

export function getCssMetrics(text: string): CssMetrics {
  return {
    lines: text ? text.split(/\r\n|\r|\n/u).length : 0,
    characters: Array.from(text).length,
    bytes: new TextEncoder().encode(text).length,
  };
}

export function getCompressionMetrics(
  input: string,
  output: string,
): CompressionMetrics {
  const inputBytes = getCssMetrics(input).bytes;
  const outputBytes = getCssMetrics(output).bytes;
  const bytesSaved = inputBytes - outputBytes;
  return {
    inputBytes,
    outputBytes,
    bytesSaved,
    percentage: inputBytes ? (bytesSaved / inputBytes) * 100 : 0,
  };
}

export function validateCssFile(
  file: Pick<File, "name" | "type" | "size">,
): string | null {
  const extensionAllowed = /\.css$/iu.test(file.name);
  const mimeAllowed =
    !file.type || file.type === "text/css" || file.type === "text/plain";
  if (!extensionAllowed || !mimeAllowed)
    return "Unsupported file. Choose a standard .css file.";
  if (file.size > MAX_CSS_FILE_BYTES)
    return "This file exceeds the 2 MiB limit. Choose a smaller CSS file.";
  return null;
}
