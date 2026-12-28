import { describe, expect, it } from "vitest";

import {
  cardSvg,
  fitText,
  inkOn,
  readReviewLink,
  SIZES,
  WORDINGS,
} from "./logic";

/** Counts every letter as half as wide as it is high. */
const measure = (text: string) => text.length / 2;

describe("readReviewLink", () => {
  it("accepts a link from Google", () => {
    expect(readReviewLink("https://g.page/r/CabcEBM/review")).toEqual({
      url: "https://g.page/r/CabcEBM/review",
    });
    expect(
      readReviewLink("search.google.com/local/writereview?placeid=x").warning,
    ).toBeUndefined();
  });

  it("warns about links that open something else", () => {
    expect(readReviewLink("https://g.page/r/CabcEBM").warning).toContain(
      "/review",
    );
    expect(readReviewLink("https://google.evil.example/x").warning).toContain(
      "doesn't lead to Google",
    );
    expect(readReviewLink("my shop").error).toBeDefined();
    expect(readReviewLink(" ")).toEqual({});
  });
});

describe("fitText", () => {
  it("breaks lines and shrinks until the text fits", () => {
    expect(fitText("one two", 100, 100, 10, false, measure)).toEqual({
      lines: ["one two"],
      size: 10,
    });
    const { lines, size } = fitText(
      "a rather long name for a small shop",
      40,
      26,
      10,
      true,
      measure,
    );
    expect(lines.length * size * 1.3).toBeLessThanOrEqual(26);
    expect(
      Math.max(...lines.map((line) => measure(line) * size)),
    ).toBeLessThanOrEqual(40.001);
  });
});

describe("cardSvg", () => {
  it("draws every size and escapes what people type", () => {
    for (const size of SIZES) {
      const svg = cardSvg(
        {
          url: "https://g.page/r/x/review",
          name: 'Tea & <b> "Co"',
          title: WORDINGS[0].title,
          hint: WORDINGS[0].hint,
          thanks: "",
          color: "#0f766e",
          size,
        },
        measure,
      );
      expect(svg).toContain("&amp;");
      expect(svg).not.toContain("<b>");
      expect(size.columns * size.width).toBeLessThanOrEqual(210);
      expect(size.rows * size.height).toBeLessThanOrEqual(297);
    }
  });

  it("picks letters that can be read", () => {
    expect(inkOn("#0f766e")).toBe("#ffffff");
    expect(inkOn("#fde047")).toBe("#1c1917");
  });
});
