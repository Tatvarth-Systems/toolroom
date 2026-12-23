import { describe, expect, it } from "vitest";

import { planHeaders, writeDate, type HeaderSettings } from "./plan";

const SIZE = { width: 200, height: 300 };

const SETTINGS: HeaderSettings = {
  pages: [0, 1],
  texts: { "top-left": "{file}", "bottom-right": "{page} of {pages}, {date}" },
  start: 1,
  date: "23 December 2026",
  file: "Report",
  look: { font: "sans", size: 10, color: "#000000" },
  margin: { edge: 20, side: 30 },
  rule: false,
  mirrored: false,
};

/** Lists what is written on a page. */
const textsOn = (settings: Partial<HeaderSettings>, page: number) =>
  (
    planHeaders(Array(4).fill(SIZE), { ...SETTINGS, ...settings }).get(page) ??
    []
  ).flatMap((mark) => (mark.kind === "text" ? mark.lines : []));

describe("writeDate", () => {
  it.each([
    ["long", "3 December 2026"],
    ["us", "December 3, 2026"],
    ["slashes", "03/12/2026"],
    ["iso", "2026-12-03"],
  ] as const)("writes %s dates", (style, expected) => {
    expect(writeDate("2026-12-03", style)).toBe(expected);
  });

  it("gives nothing for a day that doesn't exist", () => {
    expect(writeDate("", "long")).toBe("");
  });
});

describe("planHeaders", () => {
  it("fills in what stands in braces", () => {
    expect(textsOn({}, 1)).toEqual(["Report", "2 of 2, 23 December 2026"]);
  });

  it("counts from the first page that gets one", () => {
    expect(textsOn({ pages: [1, 2, 3], start: 1 }, 3)[1]).toMatch(/^3 of 3/);
    expect(textsOn({ pages: [1, 2, 3] }, 0)).toEqual([]);
  });

  it("does nothing without text", () => {
    expect(
      planHeaders([SIZE], { ...SETTINGS, texts: { "top-left": " " } }).size,
    ).toBe(0);
  });

  it("draws a line only where there is text", () => {
    const marks = planHeaders([SIZE], {
      ...SETTINGS,
      pages: [0],
      texts: { "top-center": "A" },
      rule: true,
    }).get(0)!;
    const lines = marks.filter(({ kind }) => kind === "line");
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ to: [170, expect.closeTo(35.1, 1)] });
  });
});
