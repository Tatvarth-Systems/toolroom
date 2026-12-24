import { describe, expect, it } from "vitest";

import { toggleList } from "./logic";

describe("toggleList", () => {
  it("adds, changes and removes list signs", () => {
    expect(toggleList("one\n\ntwo", "bullets")).toBe("• one\n\n• two");
    expect(toggleList("• one\n• two", "numbers")).toBe("1. one\n2. two");
    expect(toggleList("1. one\n2. two", "numbers")).toBe("one\ntwo");
  });
  it("leaves blank text alone", () => {
    expect(toggleList("", "arrows")).toBe("");
  });
});
