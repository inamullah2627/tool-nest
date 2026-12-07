import type { NextConfig } from "next";
import { resolveSiteOrigin } from "./src/config/site-origin";

const { mode } = resolveSiteOrigin(
  process.env.TOOLNEST_ENV,
  process.env.NEXT_PUBLIC_SITE_URL,
);

const nextConfig: NextConfig = {
  env: { TOOLNEST_ENV: mode },
  async headers() {
    return mode === "preview"
      ? [
          {
            source: "/:path*",
            headers: [{ key: "X-Robots-Tag", value: "noindex" }],
          },
        ]
      : [];
  },
  agentRules: false,
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
