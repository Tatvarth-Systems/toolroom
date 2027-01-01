import { describe, expect, it } from "vitest";

import { changeLines, DEFAULT_AFFIX_OPTIONS, type AffixOptions } from "./logic";

/** Changes lines with the defaults plus the given options. */
const run = (text: string, change: Partial<AffixOptions>) =>
  changeLines(text, { ...DEFAULT_AFFIX_OPTIONS, ...change });

describe("changeLines", () => {
  it("takes off every number it can add", () => {
    expect(
      changeLines("9999. a\n10000. b\n1000000) c", {
        ...DEFAULT_AFFIX_OPTIONS,
        mode: "remove",
      }).text,
    ).toBe("a\nb\nc");
  });

  it("adds a prefix and suffix to every line, skipping blank ones", () => {
    expect(run("a\n\nb", { prefix: "'", suffix: "'," })).toEqual({
      text: "'a',\n\n'b',",
      changed: 2,
    });
  });

  it("can change blank lines too", () => {
    expect(run("a\n\nb", { prefix: "- ", skipBlank: false }).text).toBe(
      "- a\n- \n- b",
    );
  });

  it("reads \\t in a prefix as a tab", () => {
    expect(run("a", { prefix: "\\t" }).text).toBe("\ta");
  });

  it("numbers lines from any start, padded to the same width", () => {
    expect(
      run("a\nb\n\nc\n", { numbering: "dot", start: 9, pad: true }).text,
    ).toBe("09. a\n10. b\n\n11. c\n");
    expect(run("a\nb", { numbering: "brackets" }).text).toBe("(1) a\n(2) b");
  });

  it("keeps Windows line endings", () => {
    expect(run("a\r\nb\r\n", { suffix: ";" }).text).toBe("a;\r\nb;\r\n");
  });

  it("removes a prefix, a suffix and list markers", () => {
    expect(
      run("'a',\n'b',\nc", { mode: "remove", prefix: "'", suffix: "'," }),
    ).toEqual({
      text: "a\nb\nc",
      changed: 2,
    });
    expect(
      run(
        "1. one\n  2) two\n(3) three\n• four\n- five\na) six\n#7 seven\nI. think",
        {
          mode: "remove",
        },
      ).text,
    ).toBe("one\n  two\nthree\nfour\nfive\nsix\nseven\nI. think");
  });

  it("leaves numbers that aren't list markers", () => {
    expect(run("2024 was good\n3.5 kg", { mode: "remove" }).text).toBe(
      "2024 was good\n3.5 kg",
    );
  });
});
