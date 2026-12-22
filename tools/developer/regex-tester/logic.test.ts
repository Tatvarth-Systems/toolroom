import { describe, expect, it } from "vitest";

import { explainRegex } from "./explain";
import { PATTERNS } from "./patterns";
import { groupNames, runRegex, type RegexTask } from "./run";

/** Runs a pattern on some text. */
const run = (
  pattern: string,
  flags: string,
  text: string,
  more: Partial<RegexTask> = {},
) =>
  runRegex({ pattern, flags, text, mode: "match", replacement: "", ...more });

/** Explains a pattern as lines, with dashes for depth. */
const explain = (pattern: string, flags = "") =>
  explainRegex(pattern, flags).parts.map(
    ({ text, meaning, depth }) => `${"-".repeat(depth)}${text} = ${meaning}`,
  );

describe("runRegex", () => {
  it("lists matches with named and missing groups", () => {
    expect(run("(?<y>\\d+)(x)?", "g", "12 3x").matches).toEqual([
      {
        start: 0,
        end: 2,
        text: "12",
        groups: [
          { name: "y", value: "12" },
          { name: undefined, value: undefined },
        ],
      },
      {
        start: 3,
        end: 5,
        text: "3x",
        groups: [
          { name: "y", value: "3" },
          { name: undefined, value: "x" },
        ],
      },
    ]);
    expect(run("a", "", "aaa").matches).toHaveLength(1);
    expect(run("", "g", "ab").matches).toHaveLength(3);
    expect(run("z", "", "ab").matches).toEqual([]);
  });

  it("replaces and splits", () => {
    expect(
      run("(\\w+) (\\w+)", "g", "a b c d", {
        mode: "replace",
        replacement: "$2-$1\\n",
      }).replaced,
    ).toBe("b-a\n d-c\n");
    expect(
      run("a", "", "aa", { mode: "replace", replacement: "$&!" }).replaced,
    ).toBe("a!a");
    expect(run("\\s*,\\s*", "", "a , b,c", { mode: "split" }).pieces).toEqual([
      "a",
      "b",
      "c",
    ]);
  });

  it("stops listing at the limit but replaces everything", () => {
    const report = run("a", "g", "a".repeat(1500), {
      mode: "replace",
      replacement: "",
    });
    expect([report.matches.length, report.more, report.replaced]).toEqual([
      1000,
      true,
      "",
    ]);
  });

  it("finds group names", () => {
    expect(groupNames("(?<a>x)(?:y)([(]\\()(?<=z)(?<b>.)")).toEqual([
      "a",
      undefined,
      "b",
    ]);
  });
});

describe("explainRegex", () => {
  it("explains each part", () => {
    expect(explain("^\\d{4}-(?<m>0[1-9]|1[0-2])$")).toEqual([
      "^ = the start of the text",
      "\\d{4} = a digit, 0 to 9, exactly 4 times",
      '- = the text "-"',
      '(?<m>…) = a group named "m" (group 1)',
      '-0 = the text "0"',
      "-[1-9] = one of: 1 to 9",
      "-| = or",
      '-1 = the text "1"',
      "-[0-2] = one of: 0 to 2",
      "$ = the end of the text",
    ]);
  });

  it("knows lookarounds, classes, escapes and lazy repeats", () => {
    expect(explain("a\\.b(?!c).*?[^\\s,]\\1\\p{L}\\u20b9", "su")).toEqual([
      'a.b = the text "a.b"',
      "(?!…) = only if not followed by",
      '-c = the text "c"',
      ".*? = any character, line breaks too, any number of times, or not at all, as few as possible",
      "[^\\s,] = any character except: a space, tab or line break, ,",
      "\\1 = the same text that group 1 matched",
      "\\p{L} = a character with the Unicode property L",
      '\\u20b9 = the character "₹"',
    ]);
    expect(explain("abc+")).toEqual([
      'ab = the text "ab"',
      'c+ = the character "c", one or more times',
    ]);
  });

  it("warns about nested repeats only", () => {
    expect(explainRegex("^(a+)+$", "").warnings).toHaveLength(1);
    expect(explainRegex("(?:\\w+\\s?)*", "").warnings).toHaveLength(1);
    expect(explainRegex("(?:ab)+c*(?:d{2}){3}", "").warnings).toEqual([]);
  });

  it("covers every saved pattern completely", () => {
    for (const { pattern, flags } of PATTERNS)
      expect(explainRegex(pattern, flags).parts.length).toBeGreaterThan(0);
  });
});

describe("saved patterns", () => {
  it("find what their examples promise", () => {
    expect(
      PATTERNS.map(({ pattern, flags, text }) =>
        run(pattern, flags, text).matches.map((match) => match.text),
      ),
    ).toEqual([
      ["asha@example.com", "sales+in@shop.example.co.in"],
      ["https://example.com/a?b=1", "http://example.org"],
      ["2026-01-31", "2026-02-14"],
      ["09:30", "18:00", "23:59:59"],
      ["98765 43210", "+91 9876543210", "09876543210"],
      ["1,234.50", "12,34,567"],
      ["192.168.1.10", "8.8.8.8"],
      ["#ff6600", "#FFF", "#00000080"],
      ['<p class="a">', "<b>", "</b>", "</p>"],
      ["is is", "the the"],
      ["   ", " \t"],
      ['"name"', '"Asha \\"A\\" Rao"', '"city"', '"Pune"'],
    ]);
  });
});
