import { describe, expect, it } from "vitest";

import { IMAGE_SIZES } from "../_kit/image-sizes";
import { placeQuote, readQuotes } from "./logic";

/** Every letter is half as wide as it is high. */
const measure = (_: unknown, line: string) => line.length / 2;

describe("readQuotes", () => {
  it("separates quotes by empty lines and finds who said them", () => {
    expect(
      readQuotes("“Well begun\nis half done.”\n— Proverb\n\n\nKeep going.\r\n"),
    ).toEqual([
      { words: "Well begun\nis half done.", author: "Proverb" },
      { words: "Keep going.", author: "" },
    ]);
  });

  it("keeps a single line that starts with a dash", () => {
    expect(readQuotes("- just this")).toEqual([
      { words: "- just this", author: "" },
    ]);
    expect(readQuotes(" \n ")).toEqual([]);
  });

  it("keeps quotation marks that don't surround everything", () => {
    expect(readQuotes('He said "no".')[0].words).toBe('He said "no".');
  });
});

describe("placeQuote", () => {
  it.each(IMAGE_SIZES.map((size) => [size.id, size] as const))(
    "keeps short and long quotes on %s, in order and without overlap",
    (_, size) => {
      for (const words of ["Go.", "many words in a long quote ".repeat(16)])
        for (const align of ["left", "center"] as const) {
          const marks = placeQuote(
            { words, author: "Somebody" },
            {
              index: 0,
              count: 1,
              size,
              name: "@name",
              style: {
                text: "#ffffff",
                accent: "#ffffff",
                font: "serif",
                align,
              },
              measure,
            },
          );
          const areas = marks.slice(1).map(({ y, size: letters, text }) => {
            const half = (text.split("\n").length * letters * 1.22) / 2;
            return { top: y - half, bottom: y + half };
          });
          expect(areas).toHaveLength(3);
          expect(areas[0].top).toBeGreaterThanOrEqual(0);
          expect(areas[2].bottom).toBeLessThanOrEqual(size.height);
          expect(areas[0].bottom).toBeLessThanOrEqual(areas[1].top);
          expect(areas[1].bottom).toBeLessThanOrEqual(areas[2].top + 0.01);
          for (const { x, text, size: letters } of marks) {
            const half =
              (Math.max(...text.split("\n").map((line) => line.length)) *
                letters) /
              4;
            expect(x - half).toBeGreaterThanOrEqual(-0.01);
            expect(x + half).toBeLessThanOrEqual(size.width);
          }
        }
    },
  );
});
