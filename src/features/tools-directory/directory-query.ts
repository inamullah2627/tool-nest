import { categories } from "../../data/tools";
import type { CategoryId } from "@/types/tool";

export type DirectoryQuery = {
  query: string;
  category: CategoryId | "all";
  availability: "now" | "soon";
};

export const defaultDirectoryQuery: DirectoryQuery = {
  query: "",
  category: "all",
  availability: "now",
};

export function readDirectoryQuery(
  get: (key: string) => string | null | undefined,
): DirectoryQuery {
  const requestedCategory = get("category");
  return {
    query: get("q") ?? "",
    category:
      categories.find(({ id }) => id === requestedCategory)?.id ?? "all",
    availability: get("availability") === "soon" ? "soon" : "now",
  };
}

export function writeDirectoryQuery(url: URL, filters: DirectoryQuery) {
  const params = url.searchParams;
  function set(key: string, value: string) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  set("q", filters.query.trim());
  set("category", filters.category === "all" ? "" : filters.category);
  set("availability", filters.availability === "now" ? "" : "soon");
}
