import {
  decodePDFRawStream,
  degrees,
  type PDFArray,
  type PDFDocument,
  type PDFRawStream,
} from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";

import { openDocument, saveDocument } from "../_kit/document";
import { makeFile, makePdf, pageTexts, textIn } from "../_kit/fixtures";
import { writeHiddenText, type ReadLine } from "../_kit/hidden-text";
import { encodeGrayJpeg } from "../_kit/jpeg";
import type { PageText } from "../_kit/page-text";
import { eraseLines, findThreshold, toPgm, type Gray } from "./erase-lines";
import { addReadText } from "./logic";
import {
  countLetters,
  dropKnown,
  howSure,
  toLines,
  toPageText,
  turnOf,
} from "./words";

/** One line with words of a given place. */
const lineOf = (...words: [string, number, number, number?][]): ReadLine => ({
  size: 10,
  words: words.map(([text, from, to, sure = 95]) => ({
    text,
    sure,
    from: [from, 50],
    to: [to, 50],
  })),
});

/** Writes a word the way it is stored in the file. */
const hex = (text: string) =>
  [...text]
    .map((letter) => letter.charCodeAt(0).toString(16).padStart(4, "0"))
    .join("");

/** Reads all texts of a file. Hidden ones have two bytes for each letter. */
const readWords = async (document: PDFDocument) =>
  (await textIn(document)).replaceAll("\0", "");

describe("writeHiddenText", () => {
  it("stretches each word to its place and never draws it", () => {
    const code = writeHiddenText(
      [lineOf(["Hi", 20, 40], ["है", 45, 55])],
      { width: 200, height: 300 },
      "F",
    );
    expect(code.startsWith("BT 3 Tr")).toBe(true);
    // Two letters of 5 points have to fill 20 points.
    expect(code).toContain(
      `/F 10 Tf 200 Tz 1 0 0 1 20 250 Tm <${hex("Hi ")}> Tj`,
    );
    expect(code).toContain(`<${hex("है")}> Tj`);
  });
});

describe("addReadText", () => {
  it("adds words, keeps the page and turns it upright", async () => {
    const { data } = await addReadText({
      source: { file: await makeFile({ pages: 2, links: [[0, 1]] }) },
      pages: [{ page: 0, lines: [lineOf(["Words", 20, 60])], turn: 90 }],
      name: "a.pdf",
    });
    const document = await openDocument({ file: new Blob([data]) });
    expect(await pageTexts(document)).toEqual(["Page 1", "Page 2"]);
    expect(await readWords(document)).toContain("Words");
    expect(document.getPage(0).getRotation().angle).toBe(90);
    expect(document.getPage(0).node.Annots()?.size()).toBe(1);
  });

  it("replaces what a page drew, also when the page is turned", async () => {
    const original = await makePdf({ pages: 1 });
    original.getPage(0).setRotation(degrees(90));
    const { data } = await addReadText({
      source: { file: new Blob([await saveDocument(original)]) },
      pages: [
        {
          page: 0,
          lines: [lineOf(["New", 20, 60])],
          turn: 0,
          picture: {
            jpeg: encodeGrayJpeg(new Uint8Array(64).fill(200), 8, 8, 0.8),
            width: 300,
            height: 200,
          },
        },
      ],
      name: "a.pdf",
    });
    const document = await openDocument({ file: new Blob([data]) });
    const text = await readWords(document);
    expect(text).not.toContain("Page 1");
    expect(text).toContain("New");
    const contents = document.getPage(0).node.Contents() as PDFArray;
    const [code] = contents
      .asArray()
      .map((ref) => document.context.lookup(ref) as PDFRawStream)
      .map((stream) => decodePDFRawStream(stream).decode())
      .map((bytes) => new TextDecoder().decode(bytes))
      .filter((part) => part.includes("/P Do"));
    expect(code).toContain("0 1 -1 0 200 0 cm 300 0 0 200 0 0 cm /P Do");
  });
});

describe("toLines", () => {
  const reading = [
    {
      paragraphs: [
        {
          lines: [
            {
              baseline: { x0: 100, y0: 200, x1: 300, y1: 200 },
              bbox: { x0: 100, y0: 160, x1: 300, y1: 210 },
              rowAttributes: { rowHeight: 40 },
              words: [
                {
                  text: "|Bill",
                  confidence: 90,
                  bbox: { x0: 100, y0: 160, x1: 180, y1: 200 },
                },
                {
                  text: "|",
                  confidence: 45,
                  bbox: { x0: 190, y0: 160, x1: 195, y1: 200 },
                },
              ],
            },
          ],
        },
      ],
    },
  ];
  /** Reads the place of the first word on a page of 400 by 600 points. */
  const place = (turn: number) => {
    const [{ words }] = toLines(reading, {
      width: 400,
      height: 600,
      scale: 2,
      turn,
    });
    return [words.length, ...words[0].from, ...words[0].to];
  };

  it("maps pixels to the page for every turn and drops dirt", () => {
    const size = { width: 400, height: 600, scale: 2, turn: 0 };
    expect(toLines(reading, size)[0].words[0].text).toBe("Bill");
    expect(place(0)).toEqual([1, 50, 100, 90, 100]);
    expect(place(90)).toEqual([1, 100, 550, 100, 510]);
    expect(place(180)).toEqual([1, 350, 500, 310, 500]);
    expect(place(270)).toEqual([1, 300, 50, 300, 90]);
  });

  it("gives upright text for a page that lies on its side", () => {
    const size = { width: 400, height: 600 };
    const lines = toLines(reading, { ...size, scale: 2, turn: 90 });
    const [{ angle, pieces }] = toPageText(lines, size).layers;
    expect(angle).toBe(270);
    expect(turnOf(lines)).toBe(90);
    expect(pieces[0].right - pieces[0].left).toBeCloseTo(40);
  });
});

describe("text that runs up the page", () => {
  it("is placed along its own line", () => {
    const [line] = toLines(
      [
        {
          paragraphs: [
            {
              lines: [
                {
                  baseline: { x0: 80, y0: 400, x1: 80, y1: 100 },
                  bbox: { x0: 40, y0: 100, x1: 90, y1: 400 },
                  rowAttributes: { rowHeight: 40 },
                  words: [
                    {
                      text: "Side",
                      confidence: 90,
                      bbox: { x0: 40, y0: 200, x1: 80, y1: 400 },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
      { width: 400, height: 600, scale: 1, turn: 0 },
    );
    expect(line.words[0].from).toEqual([80, 400]);
    expect(line.words[0].to).toEqual([80, 200]);
    expect(turnOf([line])).toBe(90);
  });
});

describe("toPageText", () => {
  it("puts the words of a crooked page on straight lines", () => {
    const lines = [100, 130].map((top): ReadLine => ({
      size: 10,
      words: ["a", "b", "c"].map((text, index) => ({
        text,
        sure: 90,
        from: [20 + index * 100, top + index * 5],
        to: [50 + index * 100, top + 1.5 + index * 5],
      })),
    }));
    const [{ pieces }] = toPageText(lines, { width: 400, height: 600 }).layers;
    const [a, , c, d] = pieces.map(({ baseline }) => baseline);
    expect(a).toBeCloseTo(c, 0);
    expect(d - a).toBeCloseTo(30, 0);
  });
});

describe("dropKnown and the counts", () => {
  const page: PageText = {
    width: 200,
    height: 300,
    across: [],
    down: [],
    layers: [
      {
        angle: 0,
        pieces: [
          { text: "Page 7", left: 18, right: 42, baseline: 51, size: 10 },
        ],
      },
    ],
  };

  it("leaves out words that are text already", () => {
    const [line] = dropKnown([lineOf(["7", 20, 40], ["new", 60, 80])], page);
    expect(line.words.map(({ text }) => text)).toEqual(["new"]);
    expect(dropKnown([lineOf(["7", 20, 40])], page)).toEqual([]);
  });

  it("counts letters and weighs how sure a reading is", () => {
    expect(countLetters(page)).toBe(5);
    expect(howSure([lineOf(["abc", 0, 9, 90], ["d", 9, 12, 50])])).toBe(80);
    expect(howSure([])).toBe(0);
  });
});

describe("eraseLines", () => {
  /** Makes a white page of 300 by 200 pixels and draws on it. */
  const draw = (paint: (dot: (x: number, y: number) => void) => void): Gray => {
    const page = { width: 300, height: 200, data: new Uint8Array(60000) };
    page.data.fill(240);
    paint((x, y) => {
      page.data[y * 300 + x] = 40;
    });
    return page;
  };
  /** Counts dark pixels. */
  const countInk = ({ data }: Gray) =>
    data.filter((value) => value < 200).length;

  it("wipes ruled lines, also slightly slanted ones", () => {
    const page = draw((dot) => {
      for (let x = 10; x < 290; x += 1) {
        dot(x, 50 + Math.floor(x / 60));
        dot(x, 51 + Math.floor(x / 60));
      }
      for (let y = 20; y < 180; y += 1) dot(100, y);
    });
    expect(countInk(page)).toBeGreaterThan(600);
    expect(countInk(eraseLines(page, 100).page)).toBeLessThan(15);
  });

  it("tells a table from an underline", () => {
    /** Draws a frame, or only its upper edge. */
    const frame = (isWhole: boolean) =>
      draw((dot) => {
        for (let x = 10; x < 290; x += 1) {
          dot(x, 20);
          if (isWhole) dot(x, 120);
        }
        if (isWhole)
          for (let y = 21; y < 120; y += 1) {
            dot(10, y);
            dot(200, y);
          }
      });
    expect(eraseLines(frame(true), 100).hasTable).toBe(true);
    expect(eraseLines(frame(false), 100).hasTable).toBe(false);
  });

  it("keeps letters and black areas", () => {
    const page = draw((dot) => {
      for (let y = 100; y < 125; y += 1) dot(40, y);
      for (let y = 140; y < 160; y += 1)
        for (let x = 0; x < 300; x += 1) dot(x, y);
    });
    expect(countInk(eraseLines(page, 100).page)).toBe(countInk(page));
  });

  it("tells ink from paper and writes a picture file", () => {
    const page = draw((dot) => {
      for (let y = 0; y < 200; y += 1)
        for (let x = 0; x < 40; x += 1) dot(x, y);
    });
    const limit = findThreshold(page);
    expect(limit).toBeGreaterThan(40);
    expect(limit).toBeLessThan(240);
    const file = toPgm(page);
    expect(new TextDecoder().decode(file.slice(0, 15))).toBe(
      "P5\n300 200\n255\n",
    );
    expect(file.length).toBe(60015);
  });
});
