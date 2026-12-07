import type { MetadataRoute } from "next";
import { siteConfig, siteEnvironment } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap:
      siteEnvironment.mode === "preview"
        ? undefined
        : `${siteConfig.url}/sitemap.xml`,
  };
}
