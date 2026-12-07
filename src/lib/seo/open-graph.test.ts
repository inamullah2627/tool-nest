import { describe, expect, it } from "vitest";
import {
  DEFAULT_OPEN_GRAPH_INPUT,
  generateOpenGraphMetadata,
  normalizeHandle,
  parseSocialHttpUrl,
  validateLocalSocialImage,
  validateOpenGraphInput,
  type OpenGraphInput,
} from "./open-graph";
import { countCharacters } from "./meta-tags";

const base: OpenGraphInput = {
  ...DEFAULT_OPEN_GRAPH_INPUT,
  title: "Example",
  url: "https://example.com/page",
};

describe("Open Graph metadata", () => {
  it("escapes HTML attributes and preserves Unicode", () => {
    const output = generateOpenGraphMetadata({
      ...base,
      title: 'Café & "Tools" <Guide>',
      description: "اردو metadata",
    }).all.join("\n");
    expect(output).toContain("Café &amp; &quot;Tools&quot; &lt;Guide&gt;");
    expect(output).toContain("اردو metadata");
  });

  it("rejects malformed protocols, locales, dimensions and dates", () => {
    const result = validateOpenGraphInput({
      ...base,
      url: "javascript:alert(1)",
      locale: "english_US",
      imageWidth: "12.5",
      type: "article",
      articlePublishedTime: "not-a-date",
    });
    expect(result.errors.url).toBeTruthy();
    expect(result.errors.locale).toBeTruthy();
    expect(result.errors.imageWidth).toBeTruthy();
    expect(result.errors.articlePublishedTime).toBeTruthy();
  });

  it("requires a trimmed title and valid absolute page URL", () => {
    expect(
      validateOpenGraphInput({ ...base, title: "   ", url: "" }).errors,
    ).toMatchObject({
      title: "Page title is required.",
      url: "Enter a complete HTTP or HTTPS page URL.",
    });
  });

  it("emits conditional article fields and omits profile fields", () => {
    const output = generateOpenGraphMetadata({
      ...base,
      type: "article",
      articleAuthor: "Ayesha",
      articlePublishedTime: "2026-11-27T10:00",
      articleTags: "SEO, Social",
      profileUsername: "ignored",
    }).openGraph.join("\n");
    expect(output).toContain('property="article:author"');
    expect(output.match(/property="article:tag"/gu)).toHaveLength(2);
    expect(output).not.toContain("profile:username");
  });

  it("generates profile fields only for profile metadata", () => {
    const output = generateOpenGraphMetadata({
      ...base,
      type: "profile",
      profileFirstName: "Zoë",
      profileLastName: "Khan",
      profileUsername: "zoe",
    }).openGraph.join("\n");
    expect(output).toContain('property="profile:first_name"');
    expect(output).toContain('content="Zoë"');
  });

  it("omits invalid optional image properties and never emits blob URLs", () => {
    const validation = validateOpenGraphInput({
      ...base,
      imageUrl: "blob:test",
    });
    expect(validation.errors.imageUrl).toBeTruthy();
    const output = generateOpenGraphMetadata(base).all.join("\n");
    expect(output).not.toContain("og:image");
    expect(output).not.toContain("blob:");
  });

  it("supports both Twitter card types and independent values", () => {
    const output = generateOpenGraphMetadata({
      ...base,
      twitterCard: "summary",
      twitterUseOpenGraph: false,
      twitterTitle: "Twitter title",
      twitterDescription: "Card copy",
      twitterImageUrl: "https://example.com/card.png",
      twitterSite: "toolnest",
    }).twitter.join("\n");
    expect(output).toContain('content="summary"');
    expect(output).toContain('content="@toolnest"');
    expect(output).toContain('content="Twitter title"');
  });

  it("validates local image type and size", () => {
    expect(
      validateLocalSocialImage({
        name: "image.svg",
        size: 10,
        type: "image/svg+xml",
      }),
    ).toBeTruthy();
    expect(
      validateLocalSocialImage({
        name: "large.png",
        size: 11 * 1024 * 1024,
        type: "image/png",
      }),
    ).toBeTruthy();
    expect(
      validateLocalSocialImage({
        name: "social.webp",
        size: 100,
        type: "image/webp",
      }),
    ).toBeNull();
  });

  it("accepts the exact local image limit and rejects one byte over it", () => {
    expect(
      validateLocalSocialImage({
        name: "limit.png",
        size: 10 * 1024 * 1024,
        type: "image/png",
      }),
    ).toBeNull();
    expect(
      validateLocalSocialImage({
        name: "over.png",
        size: 10 * 1024 * 1024 + 1,
        type: "image/png",
      }),
    ).toBeTruthy();
  });

  it.each([
    "https://user@example.com/page",
    "https://user:secret@example.com/page",
    "http://user@example.com/image.png",
  ])("rejects and omits credential-containing URLs: %s", (url) => {
    expect(parseSocialHttpUrl(url)).toBeNull();
    const input = { ...base, url };
    expect(validateOpenGraphInput(input).errors.url).toBeTruthy();
    expect(generateOpenGraphMetadata(input).all.join("\n")).not.toContain(url);
  });

  it.each([
    ["http://example.com", true],
    ["https://例え.テスト/路径?q=一#片", true],
    ["http://localhost:3000/page", true],
    ["http://192.168.1.2/page", true],
    ["example.com", false],
    ["/relative", false],
    ["//example.com/path", false],
    ["javascript:alert(1)", false],
    ["data:text/plain,test", false],
    ["blob:test", false],
    ["ftp://example.com/file", false],
  ])("validates supported URL syntax for %s", (url, expected) => {
    expect(Boolean(parseSocialHttpUrl(url))).toBe(expected);
  });

  it("keeps product, video and music as type-only metadata", () => {
    for (const type of ["product", "video.other", "music.song"] as const) {
      const output = generateOpenGraphMetadata({ ...base, type }).openGraph;
      expect(output).toContain(
        '<meta property="og:type" content="' + type + '" />',
      );
      expect(
        output.some((line) => /property="(?:product|video|music):/u.test(line)),
      ).toBe(false);
    }
  });

  it("keeps image child properties conditional on a valid primary image", () => {
    const output = generateOpenGraphMetadata({
      ...base,
      imageAlt: "Ignored",
      imageWidth: "1200",
      imageHeight: "630",
      imageType: "image/png",
      secureImageUrl: "https://example.com/secure.png",
    }).openGraph.join("\n");
    expect(output).not.toContain("og:image:");
  });

  it("normalizes handle boundaries and counts Unicode code points", () => {
    expect(normalizeHandle("a".repeat(15))).toBe("@" + "a".repeat(15));
    expect(normalizeHandle("a".repeat(16))).toBe("");
    expect(normalizeHandle("@tool_nest")).toBe("@tool_nest");
    expect(countCharacters("😀e\u0301")).toBe(3);
  });

  it("preserves ordering, multiline values and entity double escaping", () => {
    const output = generateOpenGraphMetadata({
      ...base,
      title: "A &amp; B",
      description: "first\nsecond",
    }).all;
    expect(output[0]).toContain("A &amp;amp; B");
    expect(output[1]).toContain("first\nsecond");
    expect(
      output.findIndex((line) => line.includes("og:type")),
    ).toBeGreaterThan(output.findIndex((line) => line.includes("og:url")));
    expect(
      output.findIndex((line) => line.includes("twitter:card")),
    ).toBeGreaterThan(output.findIndex((line) => line.includes("og:locale")));
  });

  it("keeps malformed UTF-16 deterministic for browser encoding boundaries", () => {
    const loneSurrogate = "\ud800";
    const output = generateOpenGraphMetadata({
      ...base,
      title: "before" + loneSurrogate + "after",
    }).all.join("\n");
    expect(output).toContain(loneSurrogate);
    expect(new TextEncoder().encode(loneSurrogate)).toEqual(
      new TextEncoder().encode("\ufffd"),
    );
  });
});
