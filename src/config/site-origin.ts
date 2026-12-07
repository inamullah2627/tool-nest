const localOrigin = "http://localhost:3000";

export function normalizeSiteOrigin(value: string | undefined) {
  const input = value?.trim();
  if (!input) return undefined;
  const match = input.match(/^https?:\/\/([^/?#\\\s]+)\/?$/i);
  if (!match || match[1].includes("@")) return undefined;
  try {
    const url = new URL(input);
    url.hostname = url.hostname.replace(/\.$/, "");
    return url.origin;
  } catch {
    return undefined;
  }
}

export function resolveSiteOrigin(mode = "local", value?: string) {
  const origin = normalizeSiteOrigin(value);
  if (mode === "local" || mode === "preview") {
    if (value?.trim() && !origin) {
      throw new Error(
        "NEXT_PUBLIC_SITE_URL must be a valid HTTP or HTTPS origin.",
      );
    }
    return { mode, origin: origin ?? localOrigin };
  }
  if (mode !== "release") {
    throw new Error("TOOLNEST_ENV must be local, preview, or release.");
  }
  if (origin) {
    const { protocol, hostname } = new URL(origin);
    const labels = hostname.split(".");
    const isDomain =
      labels.length > 1 &&
      labels.every((label) =>
        /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i.test(label),
      ) &&
      /[a-z]/i.test(labels.at(-1)!) &&
      !/\.(example|invalid|test|localhost|local|internal|lan|home|onion|arpa)$/i.test(
        hostname,
      ) &&
      !/(^|\.)example\.(com|net|org)$/i.test(hostname);
    if (protocol === "https:" && isDomain) return { mode, origin };
  }
  throw new Error(
    "Release builds require NEXT_PUBLIC_SITE_URL to be an approved public HTTPS origin.",
  );
}
