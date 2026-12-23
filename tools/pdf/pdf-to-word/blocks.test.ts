import { describe, expect, it } from "vitest";

import type { PageText, Piece } from "../_kit/page-text";
import {
  findAlign,
  fontOf,
  joinRuns,
  makePlan,
  pickPictures,
  type Run,
  type TextBlock,
} from "./blocks";

type Placed = Partial<Piece> & { text: string; at: [number, number] };

/** Makes a page from texts with their place across and down. */
const makePage = (
  texts: readonly Placed[],
  more: Partial<PageText> = {},
): PageText => ({
  width: 600,
  height: 800,
  layers: texts.length
    ? [
        {
          angle: 0,
          pieces: texts.map(({ at: [left, baseline], size = 10, ...rest }) => ({
            left,
            baseline,
            size,
            right: left + rest.text.length * size * 0.5,
            ...rest,
          })),
        },
      ]
    : [],
  across: [],
  down: [],
  ...more,
});

/** Plans pages in their order. */
const plan = (pages: readonly PageText[], keepPages = true) =>
  makePlan(
    pages.map((text, page) => ({ page, text })),
    { keepPages },
  );

/** Gives the text of a block. */
const textOf = (block: unknown) =>
  (block as TextBlock).runs.map(({ text }) => text).join("");

const LINE = "a line that is long enough to count as text here"; // 48 letters, 240 points

describe("fontOf", () => {
  it("finds the font behind the name in the file", () => {
    expect(fontOf({ font: "ABCDEF+TimesNewRomanPS-BoldMT" })).toBe(
      "Times New Roman",
    );
    expect(fontOf({ font: "Calibri-Light" })).toBe("Calibri");
    expect(fontOf({ font: "XQZABC+Unheard", serif: true })).toBe(
      "Times New Roman",
    );
    expect(fontOf({ mono: true })).toBe("Courier New");
    expect(fontOf({})).toBe("Arial");
  });
});

describe("findAlign", () => {
  const edges = { left: 50, right: 550 };

  it("tells the ways to align text apart", () => {
    const line = (left: number, right: number) => ({ left, right });
    expect(findAlign([line(50, 300)], edges)).toBe("left");
    expect(findAlign([line(200, 400)], edges)).toBe("center");
    expect(findAlign([line(400, 550)], edges)).toBe("right");
    expect(
      findAlign([line(50, 550), line(50, 550), line(50, 200)], edges),
    ).toBe("justify");
    expect(
      findAlign([line(50, 540), line(50, 511), line(50, 200)], edges),
    ).toBe("left");
    expect(findAlign([line(100, 500), line(200, 400)], edges)).toBe("center");
  });

  it("doesn't take a line that fills the width for a centred one", () => {
    expect(findAlign([{ left: 50, right: 550 }], edges)).toBe("left");
  });
});

describe("joinRuns", () => {
  const run = (text: string, more: Partial<Run> = {}): Run => ({
    text,
    size: 10,
    font: "Arial",
    ...more,
  });

  it("mends words that were split and keeps the look of each part", () => {
    expect(
      joinRuns([
        [run("A sen-")],
        [run("tence with "), run("bold", { bold: true })],
        [run("words", { bold: true })],
      ]),
    ).toEqual([run("A sentence with "), run("bold words", { bold: true })]);
  });

  it("keeps hyphens that belong to a name", () => {
    expect(joinRuns([[run("Anna-")], [run("Maria")]])[0].text).toBe(
      "Anna-Maria",
    );
  });
});

describe("makePlan", () => {
  it("finds headings, paragraphs and lists", () => {
    const { parts, body } = plan([
      makePage([
        { text: "A title", at: [50, 60], size: 20, bold: true },
        { text: LINE, at: [50, 100] },
        { text: LINE, at: [50, 112] },
        { text: "•", at: [60, 140] },
        { text: "first entry", at: [75, 140] },
        { text: "•", at: [60, 152] },
        { text: "second entry", at: [75, 152] },
        { text: "1.", at: [60, 180] },
        { text: "with a number", at: [75, 180] },
      ]),
    ]);
    const blocks = parts[0].pages[0] as TextBlock[];
    expect(body.size).toBe(10);
    expect(blocks.map(textOf)).toEqual([
      "A title",
      `${LINE} ${LINE}`,
      "first entry",
      "second entry",
      "1.\twith a number",
    ]);
    expect(blocks[0]).toMatchObject({ level: 1 });
    expect(blocks[0].runs[0]).toMatchObject({ size: 20, bold: true });
    expect(blocks[1].level).toBeUndefined();
    expect(blocks[2]).toMatchObject({ bullet: true, indent: 75, first: -15 });
    expect(blocks[4]).toMatchObject({ indent: 75, first: -15 });
    expect(blocks[4].bullet).toBeUndefined();
  });

  it("keeps tables with their columns and aligns amounts to the right", () => {
    const rows = [
      ["Item", "Price"],
      ["Rope", "12.50"],
      ["Nails", "3.00"],
      ["Paint", "118.00"],
    ];
    const { parts } = plan([
      makePage([
        { text: LINE, at: [50, 60] },
        ...rows.flatMap(([item, price], row) => [
          { text: item, at: [50, 100 + row * 16] as [number, number] },
          {
            text: price,
            at: [400 - price.length * 5, 100 + row * 16] as [number, number],
          },
        ]),
      ]),
    ]);
    const table = parts[0].pages[0].find(({ kind }) => kind === "table");
    expect(table).toMatchObject({ isFramed: false });
    if (table?.kind !== "table") throw new Error("No table");
    expect(table.rows.map((row) => row.map(({ text }) => text))).toEqual(rows);
    expect(table.rows[1].map(({ isRight }) => isRight)).toEqual([false, true]);
    expect(table.widths).toHaveLength(2);
  });

  it("turns repeated lines into a header and footer that count by themselves", () => {
    const { parts, header, footer, start } = plan(
      [3, 4, 5].map((number, page) =>
        makePage([
          { text: "Company paper", at: [50, 30] },
          { text: `Invoice ${1040 + page * 7}`, at: [50, 100] },
          { text: `Page ${number}`, at: [280, 770] },
        ]),
      ),
    );
    expect(header.map(textOf)).toEqual(["Company paper"]);
    expect(footer[0].runs.map(({ field }) => field)).toEqual([
      undefined,
      "page",
    ]);
    expect(start).toBe(3);
    expect(parts[0].pages.map((blocks) => blocks.map(textOf))).toEqual([
      ["Invoice 1040"],
      ["Invoice 1047"],
      ["Invoice 1054"],
    ]);
  });

  it("joins a sentence over two pages for a running text", () => {
    const pages = [
      makePage([{ text: "This sentence goes on", at: [50, 100] }]),
      makePage([{ text: "on the next page.", at: [50, 90] }]),
    ];
    const joined = plan(pages, false).parts[0].pages;
    expect(joined).toHaveLength(1);
    expect(joined[0].map(textOf)).toEqual([
      "This sentence goes on on the next page.",
    ]);
    expect(plan(pages).parts[0].pages).toHaveLength(2);
  });

  it("starts a new part where the size of the pages changes", () => {
    const text = [{ text: LINE, at: [50, 100] as [number, number] }];
    const { parts } = plan([
      makePage(text),
      makePage(text, { width: 800, height: 600 }),
      makePage(text, { width: 800, height: 600 }),
    ]);
    expect(parts.map(({ width, pages }) => [width, pages.length])).toEqual([
      [600, 1],
      [800, 2],
    ]);
  });

  it("asks for a picture of a page without text", () => {
    const { parts } = plan([makePage([])]);
    expect(parts[0].pages[0]).toMatchObject([
      { kind: "picture", isPage: true, page: 0 },
    ]);
  });

  it("marks raised letters and leaves out signs that Word can't hold", () => {
    const { parts } = plan([
      makePage([
        { text: "See the note\u0001", at: [50, 100] },
        { text: "2", at: [115, 96], size: 6 },
      ]),
    ]);
    const [{ runs }] = parts[0].pages[0] as TextBlock[];
    expect(runs[0].text).toBe("See the note");
    expect(runs[1]).toMatchObject({ text: "2", shift: "up", size: 10 });
  });
});

describe("pickPictures", () => {
  const area = { left: 100, right: 300, top: 200, bottom: 400 };

  it("drops the few words on a picture and joins its strips", () => {
    const page = makePage(
      [
        { text: "Label", at: [150, 300] },
        { text: LINE, at: [50, 500] },
      ],
      {
        pictures: [
          { ...area, bottom: 300 },
          { ...area, top: 300 },
          { left: 10, right: 12, top: 10, bottom: 12 },
        ],
      },
    );
    const { areas, pieces } = pickPictures(page, page.layers[0].pieces);
    expect(areas).toEqual([area]);
    expect(pieces.map(({ text }) => text)).toEqual([LINE]);
  });

  it("keeps the text instead of a picture that lies behind it", () => {
    const page = makePage(
      [
        { text: LINE, at: [50, 300] },
        { text: LINE, at: [50, 320] },
      ],
      { pictures: [{ left: 0, right: 600, top: 0, bottom: 800 }] },
    );
    const { areas, pieces } = pickPictures(page, page.layers[0].pieces);
    expect(areas).toEqual([]);
    expect(pieces).toHaveLength(2);
  });
});
