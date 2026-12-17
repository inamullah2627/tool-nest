import { expect, it } from "vitest";
import { initial, generate, group, origin } from "./robots";

it("starts permissive and separates specific groups from the default", () => {
  const c = initial();
  expect(generate(c).text).toBe("User-agent: *\nDisallow:\n");
  c.block = true;
  c.groups.push({
    ...group("Bingbot"),
    delay: "2",
    rules: [{ directive: "Allow", path: "/public/*$" }],
  });
  const result = generate(c);
  expect(result.text).toBe(
    "User-agent: *\nDisallow: /\n\nUser-agent: Bingbot\nAllow: /public/*$\nCrawl-delay: 2\n",
  );
  expect(result.warnings).toHaveLength(2);
});
it("keeps presets independent and comments inert", () => {
  const c = initial("WordPress");
  c.comment = "Review\rDisallow: /\n# Notes";
  c.sitemaps = ["https://example.com/map.xml", "https://example.com/news.xml"];
  expect(generate(c).text).toBe(
    "# Review\n# Disallow: /\n# Notes\n\nUser-agent: *\nDisallow: /wp-admin/\nAllow: /wp-admin/admin-ajax.php\n\nSitemap: https://example.com/map.xml\nSitemap: https://example.com/news.xml\n",
  );
  expect(generate(initial("Blogger")).text).toContain(
    "Disallow: /search\nAllow: /",
  );
});
it.each([
  "javascript:alert(1)",
  "https://example.com/\nDisallow: /",
  "/map.xml",
  "https://user:pass@example.com",
])("rejects %s", (url) => expect(origin(url)).toBe(""));
it("rejects conflicting paths, injection and duplicate groups", () => {
  const c = initial("Blogger");
  c.groups[0].rules.push(
    { directive: "Allow", path: "/search" },
    { directive: "Allow", path: "/test\nDisallow: /" },
  );
  c.groups.push(
    { ...group("Googlebot"), delay: "10" },
    group("googlebot"),
    group("invalid: *"),
  );
  const result = generate(c);
  expect(result.errors).toHaveLength(4);
  expect(result.text).not.toContain("Crawl-delay");
  expect(result.text).not.toContain("/test");
});

it("suspends only the Blogger default while blocking and restores it afterwards", () => {
  const c = initial("Blogger");
  c.block = true;
  expect(generate(c).errors).toEqual([]);
  expect(generate(c).text).toBe(
    "User-agent: *\nDisallow: /\nDisallow: /search\n",
  );
  c.block = false;
  expect(generate(c).text).toContain("Allow: /");
  c.block = true;
  c.groups[0].rules.push({ directive: "Allow", path: "/" });
  expect(generate(c).errors).toHaveLength(1);
});
it("keeps empty crawler groups from overriding wildcard access", () => {
  const c = initial();
  c.block = true;
  c.groups.push(group("Googlebot"), {
    ...group("Bingbot"),
    rules: [],
    delay: "2",
  });
  expect(generate(c).text).toBe("User-agent: *\nDisallow: /\n");
});
it.each(["\u0000", "\u001f", "\u007f", "\u0085"])(
  "rejects control characters in paths and URLs",
  (char) => {
    const c = initial();
    c.sitemaps = ["https://example.org/a" + char + "b"];
    c.groups[0].rules.push({ directive: "Allow", path: "/a" + char + "b" });
    const result = generate(c);
    expect(result.errors).toHaveLength(2);
    expect(result.invalidRules.has(c.groups[0].rules[0])).toBe(true);
    expect(result.text).not.toContain(char);
  },
);
it("reports repeated conflicts once and flags each affected input", () => {
  const c = initial();
  c.block = true;
  c.groups[0].rules = [
    { directive: "Allow", path: "/" },
    { directive: "Allow", path: "/" },
  ];
  const result = generate(c);
  expect(result.errors).toHaveLength(1);
  expect(result.invalidRules.size).toBe(2);
});
