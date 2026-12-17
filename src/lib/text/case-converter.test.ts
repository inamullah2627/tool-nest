import { describe, expect, it } from "vitest";
import {
  CASE_MODES,
  convertCase,
  getTextCounts,
  splitIdentifierWords,
} from "./case-converter";

describe("case converter", () => {
  it("preserves accents and follows the runtime default locale for Turkish I", () => {
    expect(convertCase("café élève über", "upper")).toBe("CAFÉ ÉLÈVE ÜBER");
    expect(convertCase("CAFÉ ÉLÈVE ÜBER", "lower")).toBe("café élève über");
    const turkishDefault = "I".toLocaleLowerCase() === "ı";
    expect(convertCase("I İ i ı", "lower")).toBe(
      turkishDefault ? "ı i i ı" : "i i\u0307 i ı",
    );
    expect(convertCase("I İ i ı", "upper")).toBe(
      turkishDefault ? "I İ İ I" : "I İ I I",
    );
  });

  it("exposes and processes all twelve modes", () => {
    expect(CASE_MODES).toHaveLength(12);
    for (const mode of CASE_MODES)
      expect(convertCase("hello world", mode.id)).not.toBe("");
  });

  it("keeps sentence, title, and capitalized rules distinct", () => {
    const source = "THE lord of THE rings. another STORY!";
    expect(convertCase(source, "sentence")).toBe(
      "The lord of the rings. Another story!",
    );
    expect(convertCase("the lord of the rings", "title")).toBe(
      "The Lord of the Rings",
    );
    expect(convertCase("the lord of the rings", "capitalized")).toBe(
      "The Lord Of The Rings",
    );
  });

  it("capitalizes sentence starts after opening punctuation", () => {
    expect(convertCase('"hello world."', "sentence")).toBe(
      '"Hello world."',
    );
    expect(convertCase("(hello world.)", "sentence")).toBe(
      "(Hello world.)",
    );
    expect(convertCase("“hello.” (next sentence.)", "sentence")).toBe(
      "“Hello.” (Next sentence.)",
    );
  });

  it("handles common titles, initials, decimals, and Unicode punctuation conservatively", () => {
    expect(convertCase("dr. smith arrived. next sentence.", "sentence")).toBe(
      "Dr. smith arrived. Next sentence.",
    );
    expect(convertCase("j. r. r. tolkien wrote. another line.", "sentence")).toBe(
      "J. r. r. tolkien wrote. Another line.",
    );
    expect(convertCase("the value is 3.14. next sentence.", "sentence")).toBe(
      "The value is 3.14. Next sentence.",
    );
    expect(convertCase("hello。 next！ (again؟)", "sentence")).toBe(
      "Hello。 Next！ (Again؟)",
    );
  });

  it("preserves punctuation and whitespace in standard modes", () => {
    expect(convertCase("hello,  WORLD!\nnext line", "lower")).toBe(
      "hello,  world!\nnext line",
    );
    expect(convertCase("hello\n world", "upper", false)).toBe("HELLO WORLD");
    expect(convertCase("one\r\ntwo\rthree\nfour", "title")).toBe(
      "One\r\nTwo\rThree\nFour",
    );
    expect(convertCase("one\r\ntwo\rthree\nfour", "snake")).toBe(
      "one\r\ntwo\rthree\nfour",
    );
    expect(convertCase("one\r\n two\r three\n four", "upper", false)).toBe(
      "ONE TWO THREE FOUR",
    );
  });

  it("uses deterministic alternating and true inverse case", () => {
    expect(convertCase("A b-c!", "alternating")).toBe("a B-c!");
    expect(convertCase("Hello WORLD 123 🌍", "inverse")).toBe(
      "hELLO world 123 🌍",
    );
  });

  it("splits existing identifiers, separators, and acronyms", () => {
    expect(splitIdentifierWords("parseHTTPResponse-value_name")).toEqual([
      "parse",
      "HTTP",
      "Response",
      "value",
      "name",
    ]);
    expect(convertCase("parseHTTPResponse-value_name", "snake")).toBe(
      "parse_http_response_value_name",
    );
    expect(convertCase("hello world\nsecond-value", "camel")).toBe(
      "helloWorld\nsecondValue",
    );
  });

  it("supports Unicode, multiline text, acronyms, and code-point counts", () => {
    expect(convertCase("élan ÜBER 東京", "capitalized")).toBe("Élan Über 東京");
    expect(convertCase("XMLHttpRequest", "kebab")).toBe("xml-http-request");
    expect(getTextCounts("Hello 🌍\nनमस्ते दुनिया")).toEqual({
      words: 3,
      characters: 21,
      lines: 2,
    });
  });

  it("reports only the Word Counter-compatible statistics used by the UI", () => {
    expect(getTextCounts("")).toEqual({ words: 0, characters: 0, lines: 0 });
    expect(getTextCounts("  \n")).toEqual({
      words: 0,
      characters: 3,
      lines: 2,
    });
    expect(getTextCounts("😀 é\n東京")).toEqual({
      words: 2,
      characters: 7,
      lines: 2,
    });
    expect(getTextCounts(convertCase("Straße", "upper"))).toEqual({
      words: 1,
      characters: 7,
      lines: 1,
    });
  });
});
