// Bound string work using the browser's UTF-16 representation without truncating Unicode.
export const SEO_TEXT_LIMIT = 4096;
export const SEO_URL_LIMIT = 8192;
export const SEO_METADATA_LIMIT = 32_768;
export const BULK_SLUG_INPUT_LIMIT = 262_144;
export const BULK_SLUG_LINE_LIMIT = 5000;

export function metadataLimitError(input: object, key: string, value: unknown) {
  if (typeof value !== "string") return "";
  const isUrl = /url$/i.test(key) || key === "articleAuthor";
  const limit = isUrl ? SEO_URL_LIMIT : SEO_TEXT_LIMIT;
  if (value.length > limit)
    return (isUrl ? "Use a URL of 8,192 characters or fewer." : "Use 4,096 characters or fewer in each text field.");
  const total = Object.entries(input).reduce(
    (length, [name, field]) => length + (name !== key && typeof field === "string" ? field.length : 0),
    value.length,
  );
  return total > SEO_METADATA_LIMIT ? "Shorten your metadata to 32,768 characters in total." : "";
}

export function slugInputLimitError(value: string, field: "title" | "url" | "bulk") {
  if (field === "url")
    return value.length > SEO_URL_LIMIT ? "Use a URL of 8,192 characters or fewer." : "";
  if (field === "title")
    return value.length > SEO_TEXT_LIMIT ? "Use a title of 4,096 characters or fewer." : "";
  if (value.length > BULK_SLUG_INPUT_LIMIT)
    return "Keep bulk input to 262,144 characters or fewer.";
  const lines = value.split(/\r\n?|\n/u);
  if (lines.length - Number(lines.at(-1) === "") > BULK_SLUG_LINE_LIMIT)
    return "Use 5,000 lines or fewer per batch.";
  return lines.some((line) => line.length > SEO_TEXT_LIMIT)
    ? "Use 4,096 characters or fewer per line."
    : "";
}
