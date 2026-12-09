const localOrigin = "http://localhost:3000";
const productionOrigin = "https://spiffytool.com";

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
  if (mode === "local") {
    if (value?.trim() && !origin) {
      throw new Error(
        "NEXT_PUBLIC_SITE_URL must be a valid HTTP or HTTPS origin.",
      );
    }
    return { mode, origin: origin ?? localOrigin };
  }
  if (mode !== "release" && mode !== "preview") {
    throw new Error("TOOLNEST_ENV must be local, preview, or release.");
  }
  if (value !== productionOrigin) {
    throw new Error(
      "Preview and release builds require NEXT_PUBLIC_SITE_URL=https://spiffytool.com.",
    );
  }
  return { mode, origin: productionOrigin };
}
