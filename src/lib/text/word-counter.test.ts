import { describe, expect, it } from "vitest";
import {
  analyzeText,
  countSentencesFallback,
  estimateDurationSeconds,
  getUtf8ByteLength,
  getKeywordFrequency,
  MAX_TEXT_INPUT_BYTES,
  MAX_TEXT_FILE_BYTES,
  segmentWordsFallback,
  validateTextInput,
  validateTextFile,
} from "./word-counter";

describe("word counter", () => {
  it("counts words, punctuation, sentences, paragraphs and lines", () => {
    const result = analyzeText("Hello, world!\n\nThis is a test.\nLast line?");
    expect(result.wordCount).toBe(8);
    expect(result.sentenceCount).toBe(3);
    expect(result.paragraphCount).toBe(2);
    expect(result.lineCount).toBe(4);
    expect(result.longestWord).toBe("Hello");
  });

  it("counts Unicode code points and ignores whitespace when requested", () => {
    const result = analyzeText("Café 😊 世界");
    expect(result.characterCount).toBe(9);
    expect(result.characterCountNoWhitespace).toBe(7);
    expect(result.wordCount).toBe(2);
  });

  it("handles empty and repeated whitespace", () => {
    expect(analyzeText("   \n\t ").wordCount).toBe(0);
    expect(analyzeText("one    two").wordCount).toBe(2);
  });

  it("calculates case-insensitive keyword frequency and density", () => {
    const result = analyzeText("Tools tools make work work work easier");
    const keywords = getKeywordFrequency(result.words, false);
    expect(keywords[0]).toMatchObject({ word: "work", count: 3 });
    expect(keywords[0].density).toBeCloseTo((3 / 7) * 100);
  });

  it("uses 200 WPM reading and 130 WPM speaking estimates", () => {
    const result = analyzeText(Array(200).fill("word").join(" "));
    expect(result.readingTimeSeconds).toBe(60);
    expect(result.speakingTimeSeconds).toBe(93);
  });

  it("validates TXT type and the 1 MiB limit", () => {
    expect(
      validateTextFile({ name: "notes.txt", type: "text/plain", size: 10 }),
    ).toBeNull();
    expect(
      validateTextFile({
        name: "notes.pdf",
        type: "application/pdf",
        size: 10,
      }),
    ).toContain("plain .txt");
    expect(
      validateTextFile({
        name: "notes.txt",
        type: "text/plain",
        size: MAX_TEXT_FILE_BYTES + 1,
      }),
    ).toContain("1 MiB");
  });

  it("handles primary word segmentation edge cases", () => {
    expect(analyzeText("don't it’s well-known").words).toEqual([
      "don't",
      "it’s",
      "well",
      "known",
    ]);
    expect(analyzeText("123 3.14 $5.00").wordCount).toBe(3);
    expect(
      analyzeText("a@b.com https://example.com #tag @user").wordCount,
    ).toBe(6);
    expect(analyzeText("emoji 😊 café e\u0301").wordCount).toBe(3);
    expect(
      analyzeText("اردو العربية 中文 日本語 한국어").wordCount,
    ).toBeGreaterThanOrEqual(5);
    expect(analyzeText("<b>Hello</b> world").wordCount).toBe(4);
  });

  it("documents the Unicode fallback token convention", () => {
    expect(segmentWordsFallback("don't it’s well-known")).toEqual([
      "don't",
      "it’s",
      "well-known",
    ]);
    expect(segmentWordsFallback("😊 café e\u0301 中文")).toEqual([
      "café",
      "e\u0301",
      "中文",
    ]);
  });

  it("conservatively joins common titles and initial sequences", () => {
    expect(analyzeText("Dr. Smith left.").sentenceCount).toBe(1);
    expect(analyzeText("Mr. Jones stayed.").sentenceCount).toBe(1);
    expect(analyzeText("J. R. R. Tolkien wrote.").sentenceCount).toBe(1);
    expect(analyzeText("I spoke to Dr. She left.").sentenceCount).toBe(2);
    expect(analyzeText("Value is 3.14. Next.").sentenceCount).toBe(2);
    expect(analyzeText('He said: "Go now." Then left.').sentenceCount).toBe(2);
    expect(analyzeText("Wait... Really?! Yes!!").sentenceCount).toBe(3);
    expect(analyzeText("First line\nSecond line").sentenceCount).toBe(2);
    expect(analyzeText("اردو متن۔ اگلا جملہ؟").sentenceCount).toBe(2);
    expect(countSentencesFallback("One。 Two！ Three？")).toBe(3);
  });

  it("counts Unicode code points rather than grapheme clusters", () => {
    const result = analyzeText("A \u00a0\t\n😊 👍🏽 👨‍👩‍👧‍👦 e\u0301 é اردو");
    expect(analyzeText("😊").characterCount).toBe(1);
    expect(analyzeText("👍🏽").characterCount).toBe(2);
    expect(analyzeText("👨‍👩‍👧‍👦").characterCount).toBe(7);
    expect(analyzeText("e\u0301").characterCount).toBe(2);
    expect(analyzeText("é").characterCount).toBe(1);
    expect(result.characterCountNoWhitespace).toBeLessThan(
      result.characterCount,
    );
  });

  it("uses blank lines for paragraphs and newline characters for lines", () => {
    expect(analyzeText("one\ntwo")).toMatchObject({
      paragraphCount: 1,
      lineCount: 2,
    });
    expect(analyzeText("\n\none\n\n\n two\n")).toMatchObject({
      paragraphCount: 2,
      lineCount: 7,
    });
    expect(analyzeText("one\r\n\r\ntwo")).toMatchObject({
      paragraphCount: 2,
      lineCount: 3,
    });
    expect(analyzeText("one\n")).toMatchObject({
      paragraphCount: 1,
      lineCount: 2,
    });
    expect(analyzeText("!!!").paragraphCount).toBe(1);
  });

  it("enforces an exact UTF-8 byte input boundary", () => {
    const boundary = "a".repeat(MAX_TEXT_INPUT_BYTES);
    expect(getUtf8ByteLength(boundary)).toBe(MAX_TEXT_INPUT_BYTES);
    expect(validateTextInput(boundary)).toBeNull();
    expect(validateTextInput(`${boundary}a`)).toContain("UTF-8 bytes");
    expect(getUtf8ByteLength("😊")).toBe(4);
    expect(validateTextInput("😊".repeat(MAX_TEXT_INPUT_BYTES / 4))).toBeNull();
    expect(validateTextInput(`😊${boundary}`)).toContain("UTF-8 bytes");
  });

  it("keeps timing estimates finite and rounds upward", () => {
    const expected = [
      [0, 0, 0],
      [1, 1, 1],
      [100, 30, 47],
      [130, 39, 60],
      [200, 60, 93],
      [500, 150, 231],
      [1000, 300, 462],
      [2000, 600, 924],
    ];
    expected.forEach(([words, reading, speaking]) => {
      expect(estimateDurationSeconds(words, 200)).toBe(reading);
      expect(estimateDurationSeconds(words, 130)).toBe(speaking);
    });
    expect(estimateDurationSeconds(Number.NaN, 200)).toBe(0);
    expect(estimateDurationSeconds(-1, 200)).toBe(0);
  });

  it("sorts keywords and keeps the complete word-count denominator", () => {
    const analysis = analyzeText("The apple apple berry berry cat an");
    const filtered = getKeywordFrequency(analysis.words, true);
    expect(filtered.map(({ word, count }) => ({ word, count }))).toEqual([
      { word: "apple", count: 2 },
      { word: "berry", count: 2 },
      { word: "cat", count: 1 },
    ]);
    expect(filtered[0].density).toBeCloseTo((2 / analysis.wordCount) * 100);
    expect(getKeywordFrequency([], true)).toEqual([]);
  });
});
