import { analyticsOrigin } from "../../config/analytics";

export type RouteCatalog = Record<string, { title: string; toolId?: string }>;
export type AnalyticsEvent =
  | { name: "page_view" }
  | {
      name: "tool_use" | "tool_operation_success" | "tool_download";
      tool_id: string;
    };

export function resolvePage(catalog: RouteCatalog, pathname: string) {
  const path = pathname === "/" ? pathname : pathname.replace(/\/$/, "");
  return Object.hasOwn(catalog, path) ? { path, ...catalog[path] } : undefined;
}

const publicReferrers = new Set([
  "https://www.google.com",
  "https://www.bing.com",
  "https://duckduckgo.com",
  "https://search.yahoo.com",
  "https://www.wikipedia.org",
  "https://en.wikipedia.org",
  "https://github.com",
  "https://www.reddit.com",
]);

export function safeLandingReferrer(raw: string) {
  try {
    const url = new URL(raw);
    return !url.username && !url.password && publicReferrers.has(url.origin)
      ? `${url.origin}/`
      : "";
  } catch {
    return "";
  }
}

export function pageContext(
  page: NonNullable<ReturnType<typeof resolvePage>>,
  referrer: string,
) {
  return {
    page_location: analyticsOrigin + page.path,
    page_title: page.title,
    page_referrer: referrer,
  };
}

export function eventPayload(
  event: unknown,
  page: NonNullable<ReturnType<typeof resolvePage>>,
  referrer: string,
) {
  if (
    event === null ||
    typeof event !== "object" ||
    !Object.hasOwn(event, "name")
  )
    return;
  const input = event as Record<string, unknown>;
  const keys = Reflect.ownKeys(input);
  const context = pageContext(page, referrer);
  if (input.name === "page_view" && keys.length === 1)
    return { name: input.name, params: context };
  if (
    ["tool_use", "tool_operation_success", "tool_download"].some(
      (name) => name === input.name,
    ) &&
    keys.length === 2 &&
    Object.hasOwn(input, "tool_id") &&
    page.toolId &&
    input.tool_id === page.toolId
  )
    return {
      name: input.name as string,
      params: { ...context, tool_id: page.toolId },
    };
}
