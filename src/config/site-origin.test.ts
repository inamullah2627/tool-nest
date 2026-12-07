import { describe, expect, it } from "vitest";
import { normalizeSiteOrigin, resolveSiteOrigin } from "./site-origin";

describe("site origin configuration", () => {
  it("defaults local builds to the local origin", () => {
    expect(resolveSiteOrigin()).toEqual({
      mode: "local",
      origin: "http://localhost:3000",
    });
  });

  it("normalizes the configured preview origin", () => {
    expect(
      resolveSiteOrigin("preview", " https://TOOLNEST.test:443/ "),
    ).toEqual({
      mode: "preview",
      origin: "https://toolnest.test",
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

  it.each([
    undefined,
    "http://verified-domain.dev",
    "https://localhost",
    "https://127.0.0.1",
    "https://[::1]",
    "https://toolnest.example",
    "https://toolnest-verification.test",
    "https://sub.example.org.",
    "https://example.com",
    "https://example.net",
    "https://toolnest.invalid",
  ])("fails release validation for %s", (value) => {
    expect(() => resolveSiteOrigin("release", value)).toThrow(
      /approved public HTTPS origin/,
    );
  });

  it("accepts public HTTPS origin syntax without making a network request", () => {
    expect(
      resolveSiteOrigin("release", "https://verified-domain.dev/"),
    ).toEqual({
      mode: "release",
      origin: "https://verified-domain.dev",
    });
  });

  it.each(["local", "preview"])(
    "rejects a malformed configured %s origin",
    (mode) => {
      expect(() =>
        resolveSiteOrigin(mode, "https://toolnest.test/path"),
      ).toThrow(/valid HTTP or HTTPS origin/);
    },
  );

  it("rejects unknown deployment modes", () => {
    expect(() => resolveSiteOrigin("production")).toThrow(/TOOLNEST_ENV/);
  });
});
