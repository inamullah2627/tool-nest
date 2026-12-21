import { liveTools } from "../../data/tools";
import { articles } from "../../data/articles";
import { describe, expect, it } from "vitest";
import { isAnalyticsEligible } from "../../config/analytics";
import {
  consentExpiry,
  parseConsent,
  readConsent,
  saveConsent,
} from "./consent";
import { eventPayload, resolvePage, safeLandingReferrer } from "./events";
import { analyticsRoutes } from "./routes";

const apex = "https://spiffytool.com";
const now = Date.UTC(2026, 7, 31);

describe("analytics release policy", () => {
  it("requires release, explicit activation and the exact HTTPS origin", () => {
    expect(isAnalyticsEligible("release", "true", apex)).toBe(true);
    for (const [mode, flag, origin] of [
      ["release", "false", apex],
      ["release", undefined, apex],
      ["preview", "true", apex],
      ["local", "true", apex],
      ["release", "true", "http://localhost:3000"],
      ["release", "true", "https://www.spiffytool.com"],
      ["release", "true", "https://spiffytool.pages.dev"],
      ["release", "true", "https://branch.spiffytool.pages.dev"],
      ["release", "true", "https://abc123.spiffytool.pages.dev"],
    ] as const)
      expect(isAnalyticsEligible(mode, flag, origin)).toBe(false);
  });
});

describe("stored consent", () => {
  it("clamps six calendar months and remembers both decisions", () => {
    expect(new Date(consentExpiry(now)).toISOString()).toBe(
      "2027-02-28T00:00:00.000Z",
    );
    for (const decision of ["accepted", "rejected", "withdrawn"]) {
      const expiresAt = consentExpiry(now);
      const stored = JSON.stringify({
        version: 2,
        decidedAt: now,
        decision,
        expiresAt,
      });
      expect(parseConsent(stored, now)).toEqual({ state: decision, expiresAt });
      expect(parseConsent(stored, expiresAt)).toEqual({ state: "expired" });
    }
  });

  it("fails closed on invalid records and unavailable storage", () => {
    expect(parseConsent(null, now).state).toBe("undecided");
    for (const raw of [
      "{broken",
      "null",
      "[]",
      JSON.stringify({
        version: 3,
        decidedAt: now,
        decision: "accepted",
        expiresAt: consentExpiry(now),
      }),
      JSON.stringify({
        version: 2,
        decidedAt: now,
        decision: "accepted",
        expiresAt: consentExpiry(now) + 1,
      }),
      JSON.stringify({
        version: 2,
        decidedAt: now,
        decision: "accepted",
        expiresAt: consentExpiry(now),
        user: "canary",
      }),
    ])
      expect(parseConsent(raw, now).state).toBe("invalid");
    expect(readConsent().state).toBe("unavailable");
    expect(saveConsent("accepted").state).toBe("unavailable");
  });
});

describe("analytics event contract", () => {
  const catalog = analyticsRoutes();
  const tool = resolvePage(catalog, "/tools/word-counter")!;

  it("only resolves known measured paths", () => {
    expect(tool.toolId).toBe("word-counter");
    expect(resolvePage(catalog, "/tools/word-counter/")).toEqual(tool);
    for (const path of [
      "/contact",
      "/search",
      "/private@example.test",
      "/tools?q=canary",
      "/#canary",
      "/constructor",
    ])
      expect(resolvePage(catalog, path)).toBeUndefined();
    expect(Object.values(catalog).filter(({ toolId }) => toolId)).toHaveLength(
      liveTools.length,
    );
    expect(
      Object.keys(catalog).filter((path) => path.startsWith("/blog/")),
    ).toHaveLength(
      articles.filter((a) => a.status === "published" && a.content?.length)
        .length,
    );
    expect(resolvePage(catalog, "/tools/jpg-to-pdf")?.toolId).toBe(
      "jpg-to-pdf",
    );
  });

  it("allows known source origins without raw referrer components", () => {
    expect(
      safeLandingReferrer("https://www.google.com/search?q=secret#fragment"),
    ).toBe("https://www.google.com/");
    expect(safeLandingReferrer("https://github.com/path/secret")).toBe(
      "https://github.com/",
    );
    expect(safeLandingReferrer("https://secret.github.com/")).toBe("");
    expect(safeLandingReferrer("https://secret@www.google.com/")).toBe("");
  });

  it("builds only approved event names and same-page tool IDs", () => {
    for (const name of [
      "tool_use",
      "tool_operation_success",
      "tool_download",
    ]) {
      expect(eventPayload({ name, tool_id: "word-counter" }, tool, "")).toEqual(
        {
          name,
          params: {
            page_location: apex + tool.path,
            page_title: tool.title,
            page_referrer: "",
            tool_id: "word-counter",
          },
        },
      );
    }
    for (const input of [
      { name: "search", query: "canary" },
      { name: "page_view", page_location: "canary" },
      { name: "tool_download", tool_id: "word-counter", filename: "canary" },
      { name: "tool_use", tool_id: "image-compressor" },
      { name: "tool_use", tool_id: "canary" },
      {
        name: "tool_operation_success",
        tool_id: "word-counter",
        output: "canary",
      },
    ])
      expect(eventPayload(input, tool, "")).toBeUndefined();
  });
});
