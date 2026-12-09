import type { NextConfig } from "next";
import { resolveSiteOrigin } from "./src/config/site-origin";

const { mode } = resolveSiteOrigin(
  process.env.TOOLNEST_ENV,
  process.env.NEXT_PUBLIC_SITE_URL,
);

const nextConfig: NextConfig = {
  env: { TOOLNEST_ENV: mode },
  output: "export",
  trailingSlash: false,
  images: {
    loader: "custom",
    loaderFile: "./src/lib/static-image-loader.ts",
    deviceSizes: [384, 768, 1200, 1600],
    imageSizes: [],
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
