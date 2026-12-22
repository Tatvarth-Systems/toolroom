import { describe, expect, it } from "vitest";

import {
  DEFAULT_DUPLICATE_OPTIONS,
  removeDuplicateLines,
  type DuplicateOptions,
} from "./logic";

/** Runs with the defaults plus the given changes. */
const run = (text: string, change: Partial<DuplicateOptions> = {}) =>
  removeDuplicateLines(text, { ...DEFAULT_DUPLICATE_OPTIONS, ...change });

const LIST = "apple\nbanana\napple\ncherry\nbanana\napple";

describe("removeDuplicateLines", () => {
  it("returns nothing for empty input", () => {
    expect(run("")).toEqual({ text: "", kept: 0, removed: 0, repeated: [] });
  });

  it("keeps the first copy of each line in the original order", () => {
    expect(run(LIST)).toMatchObject({
      text: "apple\nbanana\ncherry",
      kept: 3,
      removed: 3,
    });
  });

  it("can keep the last copy instead", () => {
    expect(run(LIST, { keep: "last" }).text).toBe("cherry\nbanana\napple");
  });

  it("lists repeated lines with their counts and line numbers", () => {
    expect(run(LIST).repeated).toEqual([
      { text: "apple", count: 3, lines: [1, 3, 6] },
      { text: "banana", count: 2, lines: [2, 5] },
    ]);
  });

  it("shows only unique or only repeated lines", () => {
    expect(run(LIST, { view: "only-unique" }).text).toBe("cherry");
    expect(run(LIST, { view: "only-repeated" }).text).toBe("apple\nbanana");
  });

  it("matches case and outer spaces as asked", () => {
    const text = "Apple\napple \nAPPLE";
    expect(run(text).kept).toBe(3);
    expect(run(text, { ignoreCase: true }).text).toBe("Apple");
    expect(run("a\na ", { trim: false }).kept).toBe(2);
  });

  it("leaves blank lines in place unless asked to remove them", () => {
    expect(run("a\n\na\n\nb")).toMatchObject({ text: "a\n\n\nb", removed: 1 });
    expect(run("a\n\na\n\nb", { removeBlank: true })).toMatchObject({
      text: "a\nb",
      removed: 3,
    });
  });

  it("keeps Windows line endings and a final line break", () => {
    expect(run("a\r\nb\r\na\r\n").text).toBe("a\r\nb\r\n");
  });
});
