import { describe, expect, it } from "vitest";
import {
  defaultDirectoryQuery,
  readDirectoryQuery,
  writeDirectoryQuery,
} from "./directory-query";

function read(url: URL) {
  return readDirectoryQuery((key) => url.searchParams.get(key));
}

describe("directory query parameters", () => {
  it("reads a deep link and uses the first repeated value", () => {
    const url = new URL(
      "https://toolnest.test/tools?q=resize&q=crop&category=image&availability=soon",
    );
    expect(read(url)).toEqual({
      query: "resize",
      category: "image",
      availability: "soon",
    });
  });

  it("defaults unknown categories and availability to the working catalog", () => {
    const url = new URL(
      "https://toolnest.test/tools?category=unknown&availability=later",
    );
    expect(read(url)).toEqual(defaultDirectoryQuery);
  });

  it("writes supported filters and removes them on reset without disturbing other URL parts", () => {
    const url = new URL(
      "https://toolnest.test/tools?q=old&q=duplicate&ref=menu#main-content",
    );
    writeDirectoryQuery(url, {
      query: "  PDF & images  ",
      category: "pdf",
      availability: "soon",
    });
    expect(read(url)).toEqual({
      query: "PDF & images",
      category: "pdf",
      availability: "soon",
    });
    expect(url.searchParams.getAll("q")).toEqual(["PDF & images"]);

    writeDirectoryQuery(url, defaultDirectoryQuery);
    expect(read(url)).toEqual(defaultDirectoryQuery);
    expect(url.search).toBe("?ref=menu");
    expect(url.hash).toBe("#main-content");
  });
});
