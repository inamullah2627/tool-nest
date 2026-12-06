import { describe, expect, it } from "vitest";
import { highlightHtmlLines, tokenizeHtml } from "./highlight";

describe("HTML highlighting", () => {
  it("preserves the exact source while tokenizing quoted greater-than characters", () => {
    const source = `<a title="1 > 0" data-note='a > b'>&amp; {{ value }}</a>`;
    const tokens = tokenizeHtml(source);
    expect(tokens.map((token) => token.value).join("")).toBe(source);
    expect(tokens).toContainEqual({ value: '"1 > 0"', kind: "string" });
    expect(tokens).toContainEqual({ value: "'a > b'", kind: "string" });
    expect(tokens).toContainEqual({ value: "&amp;", kind: "entity" });
    expect(tokens).toContainEqual({ value: "{{ value }}", kind: "template" });
  });

  it("keeps multiline comments in comment tokens without changing line text", () => {
    const source = "<!-- first\nsecond -->\n<div>x</div>";
    const lines = highlightHtmlLines(source);
    expect(
      lines.map((line) => line.map((token) => token.value).join("")),
    ).toEqual(["<!-- first", "second -->", "<div>x</div>"]);
    expect(lines[0][0].kind).toBe("comment");
    expect(lines[1][0].kind).toBe("comment");
  });
});
