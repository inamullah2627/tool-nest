import { describe, expect, it } from "vitest";
import { tools } from "../data/tools";
import { addRecentTool, parseRecentTools } from "./recent-tools";

const ids = tools
  .filter((tool) => tool.implementationStatus === "operational")
  .map((tool) => tool.id);

describe("recent tools storage", () => {
  it.each([null, "null", "true", "{}", "[1]", "["])(
    "defaults to off for %s",
    (value) => {
      expect(parseRecentTools(value)).toBeNull();
    },
  );
  it("accepts an explicit empty history and limits restored IDs", () => {
    expect(parseRecentTools("[]")).toEqual([]);
    expect(
      parseRecentTools(JSON.stringify(["unknown", ids[0], ...ids])),
    ).toEqual(ids.slice(0, 8));
  });
  it("moves used tools to the front and preserves the eight-item limit", () => {
    expect(addRecentTool(ids.slice(0, 8), ids[9])).toEqual([
      ids[9],
      ...ids.slice(0, 7),
    ]);
    expect(addRecentTool(ids.slice(0, 8), ids[3])).toEqual([
      ids[3],
      ...ids.slice(0, 3),
      ...ids.slice(4, 8),
    ]);
    expect(addRecentTool(ids, "unknown")).toBe(ids);
  });
});
