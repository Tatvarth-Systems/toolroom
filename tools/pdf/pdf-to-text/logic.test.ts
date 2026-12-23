import { describe, expect, it } from "vitest";

import type { PageText, Piece } from "../_kit/page-text";
import { checkText, findRepeats, joinLines } from "../_kit/paragraphs";
import { writeMarkdownTable, writeText, type TextStyle } from "./logic";

type Placed = Partial<Piece> & { text: string; at: [number, number] };

/** Makes a page from texts with their place across and down. */
const makePage = (texts: readonly Placed[]): PageText => ({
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
});

/** Writes pages in one style. */
const write = (
  pages: readonly PageText[],
  style: TextStyle,
  options: { dropRepeats?: boolean; between?: "gap" | "label" | "none" } = {},
) =>
  writeText(
    pages.map((text, page) => ({ page, text })),
    { style, dropRepeats: false, between: "gap", ...options },
  );

const PARAGRAPH = makePage([
  { text: "A title", at: [50, 60], size: 20 },
  { text: "The first line of a paragraph goes on in the sec-", at: [50, 100] },
  { text: "ond line and it ends in the third one, right here", at: [50, 112] },
  { text: "with a short end.", at: [50, 124] },
  { text: "Another paragraph follows after a larger gap here.", at: [50, 150] },
]);

describe("writeText", () => {
  it("joins the lines of a paragraph and mends split words", () => {
    expect(write([PARAGRAPH], "flow")).toBe(
      "A title\n\nThe first line of a paragraph goes on in the second line and it ends in the third one, right here with a short end.\n\nAnother paragraph follows after a larger gap here.",
    );
  });

  it("keeps the lines when asked to", () => {
    expect(write([PARAGRAPH], "lines").split("\n")).toContain(
      "ond line and it ends in the third one, right here",
    );
  });

  it("reads one column after the other", () => {
    const lines = Array.from({ length: 6 }, (_, row) => [
      { text: `left side number ${row} of the page`, at: [50, 100 + row * 12] },
      {
        text: `right side number ${row} of the page`,
        at: [320, 100 + row * 12],
      },
    ]).flat() as Placed[];
    const text = write([makePage(lines)], "flow");
    expect(text.indexOf("left side number 5")).toBeLessThan(
      text.indexOf("right side number 0"),
    );
  });

  it("keeps the distance between columns with spaces", () => {
    const text = write(
      [
        makePage([
          { text: "Name", at: [50, 100] },
          { text: "Price", at: [250, 100] },
          { text: "Shirt", at: [50, 112] },
          { text: "4.00", at: [250, 112] },
        ]),
      ],
      "layout",
    );
    const [first, second] = text.split("\n");
    expect(first.indexOf("Price")).toBeGreaterThan(30);
    expect(second.indexOf("4.00")).toBe(first.indexOf("Price"));
  });

  it("writes headings, lists, links and bold text as Markdown", () => {
    const text = write(
      [
        makePage([
          { text: "A title", at: [50, 60], size: 20 },
          { text: "Some", at: [50, 100], space: true },
          { text: "bold", at: [75, 100], bold: true, space: true },
          { text: "words with a", at: [100, 100], space: true },
          { text: "link", at: [165, 100], link: "https://example.com/a" },
          { text: "• one entry", at: [60, 130] },
          { text: "• another *entry*", at: [60, 142] },
        ]),
      ],
      "markdown",
    );
    expect(text).toBe(
      "# A title\n\nSome **bold** words with a [link](https://example.com/a)\n\n- one entry\n- another \\*entry\\*",
    );
  });

  it("drops headers and page numbers that come back on every page", () => {
    const pages = [1, 2, 3, 4].map((page) =>
      makePage([
        { text: "Yearly report", at: [50, 30] },
        { text: `Words of page ${"abcd"[page - 1]} that stay`, at: [50, 200] },
        { text: `Page ${page}`, at: [50, 780] },
      ]),
    );
    expect(findRepeats(pages).size).toBe(2);
    expect(write(pages, "flow", { dropRepeats: true })).toBe(
      "Words of page a that stay\n\nWords of page b that stay\n\nWords of page c that stay\n\nWords of page d that stay",
    );
    expect(write(pages, "flow", { between: "label" })).toContain(
      "--- Page 3 ---",
    );
  });
});

describe("joinLines", () => {
  it("keeps the hyphen of names and joins Chinese without a space", () => {
    expect(joinLines(["the Anglo-", "Saxon"])).toBe("the Anglo-Saxon");
    expect(joinLines(["你好", "世界"])).toBe("你好世界");
  });
});

describe("writeMarkdownTable", () => {
  it("protects bars inside cells", () => {
    expect(
      writeMarkdownTable([
        ["a", "b"],
        ["x|y", "2"],
      ]),
    ).toBe("| a | b |\n| --- | --- |\n| x\\|y | 2 |");
  });
});

describe("checkText", () => {
  it("names pages without text", () => {
    const { empty, garbled } = checkText([
      { page: 0, text: PARAGRAPH },
      { page: 1, text: makePage([]) },
    ]);
    expect(empty).toEqual([1]);
    expect(garbled).toBe(false);
  });

  it("notices letters that a file doesn't explain, and old Hindi fonts", () => {
    const odd = makePage([{ text: "\ue001\ue002\ue003 a", at: [50, 50] }]);
    expect(checkText([{ page: 0, text: odd }]).garbled).toBe(true);
    const hindi = makePage([
      {
        text: "jke ds ikl dk ?kj gS vkSj og esa ls dks ugha gS fd",
        at: [50, 50],
      },
    ]);
    expect(checkText([{ page: 0, text: hindi }]).legacyHindi).toBe(true);
  });
});
