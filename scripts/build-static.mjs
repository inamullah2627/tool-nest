import { spawnSync } from "node:child_process";
import { globSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import nextEnv from "@next/env";

const hosted = process.env.CF_PAGES === "1";
const explicitMode = process.env.TOOLNEST_ENV;
nextEnv.loadEnvConfig(process.cwd());

const { TOOLNEST_ENV: mode, TOOLNEST_PAGES_HOSTNAME: hostname } = process.env;
if (hosted && explicitMode !== "preview" && explicitMode !== "release") {
  throw new Error(
    "Set TOOLNEST_ENV to preview or release in Pages build settings.",
  );
}

const headers = [
  "/*",
  "  X-Content-Type-Options: nosniff",
  "  Referrer-Policy: strict-origin-when-cross-origin",
  "  X-Frame-Options: DENY",
  "  Content-Security-Policy: frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
  "",
];

if (mode === "preview" || mode === "release") {
  if (
    !hostname ||
    !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.pages\.dev$/.test(hostname)
  ) {
    throw new Error(
      "Set TOOLNEST_PAGES_HOSTNAME to the assigned project hostname, without a scheme or path.",
    );
  }
  if (hosted) {
    const deployment = new URL(process.env.CF_PAGES_URL ?? "").hostname;
    if (deployment !== hostname && !deployment.endsWith(`.${hostname}`)) {
      throw new Error(
        "TOOLNEST_PAGES_HOSTNAME must match the Pages deployment project.",
      );
    }
  }
  if (
    process.env.NEXT_PUBLIC_CONTACT_API_URL !==
    "https://spiffytool-contact.inamassar26.workers.dev/api/contact"
  ) {
    throw new Error(
      "Set NEXT_PUBLIC_CONTACT_API_URL to the existing contact endpoint.",
    );
  }
  if (
    !/^[a-zA-Z0-9_-]+$/.test(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "")
  ) {
    throw new Error(
      "Set NEXT_PUBLIC_TURNSTILE_SITE_KEY to the public Turnstile site key.",
    );
  }
  headers.push(
    `https://${hostname}/*`,
    "  X-Robots-Tag: noindex",
    "",
    `https://:deployment.${hostname}/*`,
    "  X-Robots-Tag: noindex",
    "",
  );
}

const build = spawnSync(
  process.execPath,
  ["node_modules/next/dist/bin/next", "build", ...process.argv.slice(2)],
  {
    stdio: "inherit",
  },
);
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

// Next.js 16.4.6 can leave backslashes in segment filenames on Windows.
// Match the flat filenames requested by the static client router.
for (const file of globSync("**/__next.*/**/*.txt", { cwd: "out" })) {
  const parts = file.split(/[\\/]/);
  const segment = parts.findIndex((part) => part.startsWith("__next."));
  const route = parts.slice(0, segment);
  const filename = parts.slice(segment).join(".");
  renameSync(join("out", file), join("out", ...route, filename));
}

// Turbopack also emits raw URL assets for worker imports. The browser
// uses the compiled worker chunks, which stay in the export.
for (const file of globSync([
  "out/_next/static/media/*.worker.*.ts",
  "out/_next/static/**/*.map",
])) {
  unlinkSync(file);
}
// Pages treats exported HTML files as public routes. Keep the root fallback
// and the Next.js navigation payloads while dropping the redundant document.
unlinkSync("out/_not-found.html");
writeFileSync("out/_headers", headers.join("\n"));
