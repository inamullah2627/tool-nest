import { tools } from "../data/tools";

export const recentToolsKey = "spiffytool:recent-tools";
export const legacyRecentToolsKey = "toolnest:recent";
const toolIds = new Set(
  tools
    .filter((tool) => tool.implementationStatus === "operational")
    .map((tool) => tool.id),
);

export function parseRecentTools(value: string | null): string[] | null {
  if (value === null) return null;
  try {
    const ids: unknown = JSON.parse(value);
    if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string"))
      return null;
    return [...new Set<string>(ids.filter((id) => toolIds.has(id)))].slice(
      0,
      8,
    );
  } catch {
    return null;
  }
}

export function addRecentTool(ids: string[], id: string): string[] {
  return toolIds.has(id)
    ? [id, ...ids.filter((item) => item !== id)].slice(0, 8)
    : ids;
}
