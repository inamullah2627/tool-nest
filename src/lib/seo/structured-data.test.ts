import { siteConfig } from "../../config/site";
import { describe, expect, it, vi } from "vitest";
import { tools } from "../../data/tools";
import {
  buildBreadcrumbSchema,
  buildFaqPageSchema,
  buildWebApplicationSchema,
} from "./structured-data";

describe("structured data", () => {
  it("builds ordered absolute breadcrumb items", () => {
    const schema = buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "All Tools", path: "/tools" },
    ]);

    expect(schema["@type"]).toBe("BreadcrumbList");
    expect(schema.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteConfig.url + "/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "All Tools",
        item: siteConfig.url + "/tools",
      },
    ]);
  });

  it("describes an operational browser tool without invented reviews", () => {
    const tool = tools.find((item) => item.slug === "json-formatter");
    expect(tool).toBeDefined();
    const schema = buildWebApplicationSchema(tool!);

    expect(schema).toMatchObject({
      "@type": "WebApplication",
      name: "JSON Formatter",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0 },
    });
    expect(schema).not.toHaveProperty("aggregateRating");
    expect(schema).not.toHaveProperty("review");
  });

  it("maps visible FAQs to questions and accepted answers", () => {
    const schema = buildFaqPageSchema([["Is it free?", "Yes."]]);

    expect(schema).toEqual({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Is it free?",
          acceptedAnswer: { "@type": "Answer", text: "Yes." },
        },
      ],
    });
  });

  it("uses the configured origin for operational PDF Merger structured data", async () => {
    const origin = "https://toolnest-audit.invalid";
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", origin);
    vi.resetModules();
    try {
      const { buildWebApplicationSchema, buildBreadcrumbSchema } =
        await import("./structured-data");
      const tool = tools.find((item) => item.slug === "pdf-merger")!;
      const path = "/tools/pdf-merger";
      expect(tool.implementationStatus).toBe("operational");
      expect(buildWebApplicationSchema(tool)).toMatchObject({
        name: "PDF Merger",
        url: origin + path,
        provider: { "@id": origin + "/#organization" },
        offers: { price: 0 },
      });
      expect(
        buildBreadcrumbSchema([{ name: tool.name, path }]).itemListElement[0]
          .item,
      ).toBe(origin + path);
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});
