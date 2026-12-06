import { describe, expect, it } from "vitest";
import {
  countCharacters,
  escapeHtmlAttribute,
  escapeHtmlText,
  generateMetaTags,
  parseHttpUrl,
  type MetaTagInput,
  validateMetaTagInput,
} from "./meta-tags";

const base: MetaTagInput = {
  title: "Example page",
  robotsIndex: "index",
  robotsFollow: "follow",
  charset: "UTF-8",
  includeViewport: true,
};

describe("meta tag validation and URL handling", () => {
  it("requires a non-whitespace title", () => {
    expect(
      validateMetaTagInput({ ...base, title: "  " }).errors.title,
    ).toBeTruthy();
    expect(() => generateMetaTags({ ...base, title: "" })).toThrow();
  });

  it("accepts complete HTTP(S), IDN, query and fragment URLs", () => {
    expect(parseHttpUrl("https://example.com/page?x=1&y=2#part")?.hash).toBe(
      "#part",
    );
    expect(parseHttpUrl("http://localhost:3000")?.protocol).toBe("http:");
    expect(parseHttpUrl("https://münich.example/straße")?.hostname).toBe(
      "xn--mnich-kva.example",
    );
    expect(parseHttpUrl("https://例え.テスト/道")?.hostname).toContain("xn--");
  });

  it.each([
    "javascript:alert(1)",
    "data:text/html,test",
    "ftp://example.com",
    "/relative",
    "example.com",
  ])("rejects unsupported URL %s", (value) =>
    expect(parseHttpUrl(value)).toBeNull(),
  );

  it("validates both optional URL fields", () => {
    const validation = validateMetaTagInput({
      ...base,
      websiteUrl: "/page",
      canonicalUrl: "javascript:x",
    });
    expect(validation.errors.websiteUrl).toBeTruthy();
    expect(validation.errors.canonicalUrl).toBeTruthy();
  });
});

describe("meta tag escaping", () => {
  it("escapes text without treating quotes as markup", () => {
    expect(escapeHtmlText('<script>& "test"</script>')).toBe(
      '&lt;script&gt;&amp; "test"&lt;/script&gt;',
    );
  });

  it("escapes attribute quotes, apostrophes and markup", () => {
    expect(escapeHtmlAttribute("A \"quote\" & <tag> 'value'")).toBe(
      "A &quot;quote&quot; &amp; &lt;tag&gt; &#39;value&#39;",
    );
  });

  it("treats existing entities as literal input", () => {
    expect(escapeHtmlText("Already &amp; encoded")).toBe(
      "Already &amp;amp; encoded",
    );
    expect(escapeHtmlAttribute("Already &quot;encoded&quot;")).toBe(
      "Already &amp;quot;encoded&amp;quot;",
    );
  });
});

describe("meta tag generation", () => {
  it("generates supported optional fields in the fixed order", () => {
    const html = generateMetaTags({
      ...base,
      description: "Description",
      author: "Author",
      canonicalUrl: "https://example.com/page?x=1&y=2#part",
    });
    const expected = [
      "charset",
      "viewport",
      "<title>",
      "description",
      "robots",
      "author",
      "canonical",
    ];
    const positions = expected.map((value) => html.indexOf(value));
    expect(positions.every((value) => value >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(html).toContain("x=1&amp;y=2#part");
  });

  it("omits empty optional values and can omit the viewport", () => {
    const html = generateMetaTags({
      ...base,
      description: " ",
      author: "",
      canonicalUrl: "",
      includeViewport: false,
    });
    expect(html).not.toContain("viewport");
    expect(html).not.toContain('name="description"');
    expect(html).not.toContain('name="author"');
    expect(html).not.toContain('rel="canonical"');
  });

  it("supports both charset declarations", () => {
    expect(generateMetaTags(base).split("\n")[0]).toBe(
      '<meta charset="UTF-8">',
    );
    expect(
      generateMetaTags({ ...base, charset: "ISO-8859-1" }).split("\n")[0],
    ).toBe('<meta charset="ISO-8859-1">');
  });

  it.each([
    ["index", "follow"],
    ["index", "nofollow"],
    ["noindex", "follow"],
    ["noindex", "nofollow"],
  ] as const)(
    "generates one robots tag for %s, %s",
    (robotsIndex, robotsFollow) => {
      const html = generateMetaTags({ ...base, robotsIndex, robotsFollow });
      expect(html.match(/name="robots"/g)).toHaveLength(1);
      expect(html).toContain(`content="${robotsIndex}, ${robotsFollow}"`);
    },
  );

  it("trims outer whitespace but preserves multiline content", () => {
    const html = generateMetaTags({
      ...base,
      title: "  Line one\nLine two  ",
      description: "  First\nSecond  ",
    });
    expect(html).toContain("<title>Line one\nLine two</title>");
    expect(html).toContain('content="First\nSecond"');
  });

  it("preserves Unicode, surrogate pairs and combining characters", () => {
    const html = generateMetaTags({
      ...base,
      title: "Café اردو 中文 😊 e\u0301",
      description: "العربية 日本語 👨‍👩‍👧‍👦",
    });
    expect(html).toContain("Café اردو 中文 😊 e\u0301");
    expect(html).toContain("العربية 日本語 👨‍👩‍👧‍👦");
  });

  it("prevents closing elements and event attributes from breaking output", () => {
    const html = generateMetaTags({
      ...base,
      title: "</title><script>alert(1)</script>",
      description: '\"><img src=x onerror=alert(1)>',
    });
    expect(html).toContain("&lt;/title&gt;&lt;script&gt;");
    expect(html).toContain("&quot;&gt;&lt;img src=x onerror=alert(1)&gt;");
    expect(html.match(/<title>/g)).toHaveLength(1);
    expect(html.match(/name="description"/g)).toHaveLength(1);
  });

  it("matches the published standard example", () => {
    expect(
      generateMetaTags({
        title: "Handmade Ceramic Mugs | River Studio",
        description:
          "Browse durable handmade ceramic mugs, learn how each piece is fired, and choose a shape and glaze for your morning coffee.",
        websiteUrl: "https://example.com/mugs",
        canonicalUrl: "https://example.com/ceramic-mugs",
        robotsIndex: "index",
        robotsFollow: "follow",
        author: "River Studio",
        charset: "UTF-8",
        includeViewport: true,
      }),
    ).toBe(
      '<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>Handmade Ceramic Mugs | River Studio</title>\n<meta name="description" content="Browse durable handmade ceramic mugs, learn how each piece is fired, and choose a shape and glaze for your morning coffee.">\n<meta name="robots" content="index, follow">\n<meta name="author" content="River Studio">\n<link rel="canonical" href="https://example.com/ceramic-mugs">',
    );
  });
});

describe("character counts", () => {
  it.each([49, 50, 60, 61, 149, 150, 160, 161])(
    "counts boundary length %i",
    (length) => {
      expect(countCharacters("x".repeat(length))).toBe(length);
    },
  );

  it("counts Unicode code points rather than grapheme clusters", () => {
    expect(countCharacters("😊")).toBe(1);
    expect(countCharacters("e\u0301")).toBe(2);
    expect(countCharacters("👨‍👩‍👧‍👦")).toBe(7);
  });
});
