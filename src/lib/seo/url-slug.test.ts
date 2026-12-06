import { describe, expect, it } from "vitest";
import {
  DEFAULT_SLUG_OPTIONS,
  buildFullUrl,
  generateBulkSlugs,
  generateSlug,
  validateWebsiteUrl,
} from "./url-slug";

describe("URL slug generation", () => {
  it("uses every separator and normalizes punctuation and repeats", () => {
    expect(generateSlug("  Hello---world!!!  ")).toBe("hello-world");
    expect(
      generateSlug("Hello world", { ...DEFAULT_SLUG_OPTIONS, separator: "_" }),
    ).toBe("hello_world");
    expect(
      generateSlug("Hello world", { ...DEFAULT_SLUG_OPTIONS, separator: "." }),
    ).toBe("hello.world");
    expect(
      generateSlug("Hello!!! world", {
        ...DEFAULT_SLUG_OPTIONS,
        removeSpecialCharacters: false,
      }),
    ).toBe("hello!!!-world");
  });

  it("supports case, numbers, stop words, custom words and duplicate words", () => {
    const options = {
      ...DEFAULT_SLUG_OPTIONS,
      lowercase: false,
      removeNumbers: true,
      removeStopWords: true,
      removeDuplicateWords: true,
      customStopWords: "Guide",
    };
    expect(generateSlug("The 2026 Guide for React React", options)).toBe(
      "React",
    );
  });

  it("folds Latin accents while preserving other scripts", () => {
    expect(generateSlug("Café Straße déjà vu हिंदी العربية 東京")).toBe(
      "cafe-strasse-deja-vu-हिंदी-العربية-東京",
    );
    expect(
      generateSlug("Crème brûlée", {
        ...DEFAULT_SLUG_OPTIONS,
        normalizeAccents: false,
      }),
    ).toBe("crème-brûlée");
  });

  it("applies character limits with or without complete words", () => {
    expect(
      generateSlug("alpha beta gamma", {
        ...DEFAULT_SLUG_OPTIONS,
        characterLimit: 12,
      }),
    ).toBe("alpha-beta");
    expect(
      generateSlug("alpha beta gamma", {
        ...DEFAULT_SLUG_OPTIONS,
        characterLimit: 12,
        preserveCompleteWords: false,
      }),
    ).toBe("alpha-beta-g");
  });

  it("truncates by Unicode code point without splitting surrogate pairs", () => {
    const options = {
      ...DEFAULT_SLUG_OPTIONS,
      removeSpecialCharacters: false,
      characterLimit: 2,
      preserveCompleteWords: false,
    };
    expect(generateSlug("𐐀𐐁𐐂", options)).toBe("𐐨𐐩");
    expect(generateSlug("😀😀😀", options)).toBe("😀😀");
    expect(Array.from(generateSlug("👨‍👩", options))).toHaveLength(2);
    expect(
      generateSlug("e\u0301x", {
        ...options,
        normalizeAccents: false,
      }),
    ).toBe("éx");
  });

  it("preserves exact boundaries and all separators when limiting", () => {
    for (const separator of ["-", "_", "."] as const) {
      const options = {
        ...DEFAULT_SLUG_OPTIONS,
        separator,
        characterLimit: 10,
      };
      expect(Array.from(generateSlug("alpha beta", options))).toHaveLength(10);
      expect(generateSlug("abcdefghijk", options)).toBe("abcdefghij");
    }
  });

  it("uses exact case-insensitive stop words and comma/newline delimiters", () => {
    const options = {
      ...DEFAULT_SLUG_OPTIONS,
      removeStopWords: true,
      customStopWords: "BEST,guide\nTOP",
    };
    expect(generateSlug("The best theme guide topping top", options)).toBe(
      "theme-topping",
    );
    expect(
      generateSlug("alpha beta", {
        ...options,
        customStopWords: "alpha beta",
      }),
    ).toBe("alpha-beta");
  });

  it("validates only HTTP(S) URLs and safely constructs encoded paths", () => {
    expect(validateWebsiteUrl("javascript:alert(1)").valid).toBe(false);
    expect(validateWebsiteUrl("https://example.com/blog?q=x#hash").valid).toBe(
      true,
    );
    expect(buildFullUrl("https://example.com/blog", "हिंदी-guide")).toBe(
      "https://example.com/blog/%E0%A4%B9%E0%A4%BF%E0%A4%82%E0%A4%A6%E0%A5%80-guide",
    );
    expect(
      buildFullUrl("https://example.com/blog?q=x#hash", "a?b#c/d\\e%f"),
    ).toBe("https://example.com/blog/a%3Fb%23c%2Fd%5Ce%25f");
    expect(buildFullUrl("https://example.com///", "slug")).toBe(
      "https://example.com///slug",
    );
    expect(validateWebsiteUrl("https://user:secret@example.com").valid).toBe(
      false,
    );
    expect(buildFullUrl("https://example.com/a/b/", ".")).toBeNull();
    expect(buildFullUrl("https://example.com/a/b/", "..")).toBeNull();
    expect(buildFullUrl("https://example.com", "bad\ud800slug")).toBe(
      "https://example.com/bad%EF%BF%BDslug",
    );
  });

  it("keeps published examples synchronized with the utility", () => {
    expect(generateSlug("Hello World")).toBe("hello-world");
    expect(generateSlug("Next.js & React Development")).toBe(
      "next-js-react-development",
    );
    expect(generateSlug("Café 東京")).toBe("cafe-東京");
    expect(generateSlug("hello%20world")).toBe("hello-20world");
  });

  it("keeps bulk order and flags empty and duplicate results", () => {
    const entries = generateBulkSlugs("Hello World\n!!!\nhello world\n東京\n");
    expect(entries.map((entry) => entry.slug)).toEqual([
      "hello-world",
      "",
      "hello-world",
      "東京",
    ]);
    expect(entries.map((entry) => entry.line)).toEqual([1, 2, 3, 4]);
    expect(entries[1].empty).toBe(true);
    expect(entries[0].duplicate).toBe(true);
    expect(entries[2].duplicate).toBe(true);
  });

  it("normalizes every line ending and preserves interior blank lines", () => {
    const entries = generateBulkSlugs("A\r\n\rB\n\nC\n");
    expect(entries.map((entry) => entry.slug)).toEqual(["a", "", "b", "", "c"]);
    expect(generateBulkSlugs("Title\n")).toHaveLength(1);
  });

  it("handles large bulk input without dropping or reordering entries", () => {
    const input = Array.from(
      { length: 10_000 },
      (_, index) => `Title ${index}`,
    ).join("\n");
    const entries = generateBulkSlugs(input);
    expect(entries).toHaveLength(10_000);
    expect(entries[0].slug).toBe("title-0");
    expect(entries.at(-1)?.slug).toBe("title-9999");
  });
});
