import { describe, expect, it } from "vitest";

import type { PageText } from "../_kit/page-text";
import { compareWords } from "./logic";
import { compareLooks, type Picture } from "./looks";
import { joinBoxes, joinWords, readWords } from "./words";

/** Splits texts into words, one text for each page. */
const pages = (...texts: string[]) =>
  texts.map((text) => (text ? text.split(" ") : []));

/** Compares texts and shows each change as "old > new". */
const compare = async (
  before: string[][],
  after: string[][],
  ignoreCase = false,
) => {
  const result = await compareWords({ before, after, ignoreCase });
  const [a, b] = [before.flat(), after.flat()];
  return {
    ...result,
    texts: result.changes.map(
      (change) =>
        `${a.slice(...change.before).join(" ")} > ${b.slice(...change.after).join(" ")}`,
    ),
  };
};

describe("compareWords", () => {
  it("finds what was changed, added and removed", async () => {
    const { texts } = await compare(
      pages("the price is 48,000 and half is due now", "last page"),
      pages("the price is 52,000 and half is due", "the last page"),
    );
    expect(texts).toEqual(["48,000 > 52,000", "now > the"]);
  });

  it("joins changes with only a little word between them", async () => {
    const { texts } = await compare(
      pages("pay by 30 of June please"),
      pages("pay by 15 of July please"),
    );
    expect(texts).toEqual(["30 of June > 15 of July"]);
  });

  it("ignores other quotes, dashes, spaces and broken words", async () => {
    const { texts } = await compare(
      pages("it’s a well-known ex\u00adample of over lap"),
      pages("it's a well\u00adknown example of overlap"),
    );
    expect(texts).toEqual([]);
  });

  it("tells capitals apart only when asked", async () => {
    const [a, b] = [pages("Hello World"), pages("hello world")];
    expect((await compare(a, b)).texts).toHaveLength(1);
    expect((await compare(a, b, true)).texts).toHaveLength(0);
  });

  it("pairs pages after one was put in", async () => {
    const [a, b, c] = ["alpha beta gamma", "delta epsilon", "zeta eta theta"];
    const { pairs } = await compare(pages(a, b, c), pages(a, "new page", b, c));
    expect(pairs).toEqual([
      { before: 0, after: 0 },
      { after: 1 },
      { before: 1, after: 2 },
      { before: 2, after: 3 },
    ]);
  });

  it("pairs pages without words by their order", async () => {
    const { pairs } = await compare(pages("", ""), pages("", "", ""));
    expect(pairs).toEqual([
      { before: 0, after: 0 },
      { before: 1, after: 1 },
      { after: 2 },
    ]);
  });
});

describe("readWords", () => {
  /** Makes a page from lines of text. */
  const pageOf = (...lines: string[]): PageText => ({
    width: 600,
    height: 800,
    layers: [
      {
        angle: 0,
        pieces: lines.map((text, row) => ({
          text,
          left: 50,
          right: 50 + text.length * 6,
          baseline: 100 + row * 16,
          size: 12,
          mono: true,
        })),
      },
    ],
    across: [],
    down: [],
  });

  it("joins words broken at the end of a line", () => {
    const words = readWords(pageOf("this is an ex-", "ample text"), 0, true);
    expect(joinWords(words)).toBe("this is an example text");
    expect(words[3].boxes).toHaveLength(2);
  });

  it("leaves out page numbers only when asked", () => {
    const page = pageOf("some text", "more text", "Page 3 of 12");
    expect(joinWords(readWords(page, 0, true))).toBe("some text more text");
    expect(readWords(page, 0, false)).toHaveLength(8);
  });

  it("joins the areas of neighbours on a line", () => {
    const words = readWords(pageOf("one two three", "four"), 0, true);
    expect(joinBoxes(words)).toHaveLength(2);
  });
});

describe("compareLooks", () => {
  /** Makes a white picture with black boxes. */
  const draw = (...boxes: [number, number, number, number][]): Picture => {
    const [width, height] = [200, 300];
    const data = new Uint8ClampedArray(width * height * 4).fill(255);
    for (const [left, top, across, down] of boxes)
      for (let y = top; y < top + down; y += 1)
        for (let x = left; x < left + across; x += 1)
          data.fill(0, (y * width + x) * 4, (y * width + x) * 4 + 3);
    return { width, height, data };
  };
  const BASE: [number, number, number, number][] = [
    [20, 20, 120, 10],
    [20, 50, 90, 10],
    [20, 200, 140, 10],
  ];

  it("finds nothing in equal pages, also when edges are off by one dot", () => {
    expect(compareLooks(draw(...BASE), draw(...BASE)).areas).toEqual([]);
    expect(
      compareLooks(draw([20, 20, 60, 10]), draw([21, 20, 60, 10])).areas,
    ).toEqual([]);
  });

  it("finds the place of a stamp", () => {
    const { areas } = compareLooks(
      draw(...BASE),
      draw(...BASE, [100, 120, 40, 30]),
    );
    expect(areas).toHaveLength(1);
    expect(areas[0].x).toBeGreaterThan(90);
    expect(areas[0].y).toBeGreaterThan(110);
    expect(areas[0].width).toBeLessThan(60);
  });

  it("lines up a page that was scanned a little lower", () => {
    const moved = BASE.map(
      ([x, y, width, height]) =>
        [x + 3, y + 6, width, height] as [number, number, number, number],
    );
    const { areas, shift } = compareLooks(draw(...BASE), draw(...moved));
    expect(shift).toEqual({ x: 3, y: 6 });
    expect(areas).toEqual([]);
  });
});
