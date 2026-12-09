import { describe, expect, it } from "vitest";
import { normalizeSiteOrigin, resolveSiteOrigin } from "./site-origin";

describe("site origin configuration", () => {
  it("defaults local builds to the local origin", () => {
    expect(resolveSiteOrigin()).toEqual({
      mode: "local",
      origin: "http://localhost:3000",
    });
  });

  it.each([
    "not a URL",
    "https:///toolnest.test",
    "ftp://toolnest.test",
    "https://@toolnest.test",
    "https://user:pass@toolnest.test",
    "https://toolnest.test/.",
    "https://toolnest.test/path",
    "https://toolnest.test?",
    "https://toolnest.test#",
    "https://toolnest.test\\path",
  ])("rejects a non-origin input %s", (value) => {
    expect(normalizeSiteOrigin(value)).toBeUndefined();
  });

  it.each(["preview", "release"])("requires the apex in %s mode", (mode) => {
    for (const invalid of [
      undefined,
      "http://spiffytool.com",
      "https://localhost",
      "https://127.0.0.1",
      "https://www.spiffytool.com",
      "https://spiffytool.com/",
      "https://example.pages.dev",
      "https://another-domain.dev",
    ]) {
      expect(() => resolveSiteOrigin(mode, invalid)).toThrow(
        /NEXT_PUBLIC_SITE_URL=https:\/\/spiffytool\.com/,
      );
    }

    expect(resolveSiteOrigin(mode, "https://spiffytool.com")).toEqual({
      mode,
      origin: "https://spiffytool.com",
    });
  });

  it("rejects a malformed configured local origin", () => {
    expect(() =>
      resolveSiteOrigin("local", "https://toolnest.test/path"),
    ).toThrow(/valid HTTP or HTTPS origin/);
  });

  it("rejects unknown deployment modes", () => {
    expect(() => resolveSiteOrigin("production")).toThrow(/TOOLNEST_ENV/);
  });
});
