import { describe, expect, it } from "vitest";

import { parseSlugList, pushRecentSlug, toggleSlug } from "./slug-list";

describe("parseSlugList", () => {
  it("parses a JSON array of strings", () => {
    expect(parseSlugList('["a","b"]')).toEqual(["a", "b"]);
  });

  it("drops non-string items", () => {
    expect(parseSlugList('["a",1,null,"b"]')).toEqual(["a", "b"]);
  });

  it("returns [] for null, invalid JSON and non-arrays", () => {
    expect(parseSlugList(null)).toEqual([]);
    expect(parseSlugList("{oops")).toEqual([]);
    expect(parseSlugList('{"a":1}')).toEqual([]);
  });
});

describe("toggleSlug", () => {
  it("adds a missing slug to the front", () => {
    expect(toggleSlug(["a"], "b")).toEqual(["b", "a"]);
  });

  it("removes a present slug", () => {
    expect(toggleSlug(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("pushRecentSlug", () => {
  it("moves an existing slug to the front without duplicating it", () => {
    expect(pushRecentSlug(["a", "b", "c"], "c", 5)).toEqual(["c", "a", "b"]);
  });

  it("caps the list length", () => {
    expect(pushRecentSlug(["a", "b", "c"], "d", 3)).toEqual(["d", "a", "b"]);
  });
});
