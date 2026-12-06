export type JsonHighlightKind = "key" | "string" | "literal" | "number";

export type JsonHighlightToken = {
  text: string;
  kind?: JsonHighlightKind;
};

const TOKEN_PATTERN =
  /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

export function highlightJsonLine(line: string): JsonHighlightToken[] {
  const tokens: JsonHighlightToken[] = [];
  let cursor = 0;

  for (const match of line.matchAll(TOKEN_PATTERN)) {
    const offset = match.index ?? 0;
    if (offset > cursor) tokens.push({ text: line.slice(cursor, offset) });

    if (match[1]) {
      tokens.push({ text: match[1], kind: match[2] ? "key" : "string" });
      if (match[2]) tokens.push({ text: match[2] });
    } else if (match[3]) {
      tokens.push({ text: match[3], kind: "literal" });
    } else if (match[4]) {
      tokens.push({ text: match[4], kind: "number" });
    }
    cursor = offset + match[0].length;
  }

  if (cursor < line.length) tokens.push({ text: line.slice(cursor) });
  return tokens;
}
