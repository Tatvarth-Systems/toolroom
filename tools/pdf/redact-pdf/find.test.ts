import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { beforeAll, describe, expect, it } from "vitest";

import type { PageText } from "../_kit/page-text";
import { readPageText } from "../_kit/read-text";
import { makePrivate } from "../_kit/sample-checks";
import type { ViewerDocument } from "../_kit/viewer";
import {
  DETAILS,
  findLeaks,
  findMatches,
  splitByMarks,
  type Wanted,
} from "./find";

const NOTHING: Wanted = { words: [], wholeWords: true, details: new Set() };
let pages: PageText[];

beforeAll(async () => {
  const { data } = await makePrivate();
  const document = (await getDocument({ data, verbosity: 0 })
    .promise) as unknown as ViewerDocument;
  pages = [
    await readPageText(document, 0, { letters: true }),
    await readPageText(document, 1, { letters: true }),
  ];
});

/** Makes a page from lines of text, 12 points high with letters 6 points wide. */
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

describe("findMatches", () => {
  it("finds personal details by their form", () => {
    const found = findMatches(pages[0], {
      ...NOTHING,
      details: new Set(DETAILS.map(({ id }) => id)),
    }).map(({ text }) => text);
    expect(found).toEqual(
      expect.arrayContaining([
        "ABCPE1234F",
        "2345 6789 0123",
        "50100234567890",
        "98765 43210",
        "91234 56780",
        "asha.sample@mail.example",
      ]),
    );
  });

  it("puts the area exactly over the letters", () => {
    const [match] = findMatches(pageOf("one two three"), {
      ...NOTHING,
      words: ["two"],
    });
    const [box] = match.boxes;
    expect(match.boxes).toHaveLength(1);
    expect(box.x).toBeCloseTo(50 + 4 * 6 - 1.2);
    expect(box.width).toBeCloseTo(3 * 6 + 2.4);
    expect(box.y).toBeLessThan(100 - 8);
    expect(box.y + box.height).toBeGreaterThan(100 + 2);
  });

  it("finds a name that goes over the end of a line", () => {
    const [match] = findMatches(pageOf("written by Asha", "Sample in May"), {
      ...NOTHING,
      words: ["asha  sample"],
    });
    expect(match.text).toBe("Asha Sample");
    expect(match.boxes).toHaveLength(2);
  });

  it("leaves longer words alone unless asked", () => {
    const page = pageOf("Ann paid the annual fee");
    const wanted = { ...NOTHING, words: ["ann"] };
    expect(findMatches(page, wanted)).toHaveLength(1);
    expect(findMatches(page, { ...wanted, wholeWords: false })).toHaveLength(2);
  });

  it("turns areas of turned text back to the page", () => {
    const page = pageOf("two");
    const [match] = findMatches(
      { ...page, layers: [{ angle: 90, pieces: page.layers[0].pieces }] },
      { ...NOTHING, words: ["two"] },
    );
    const [box] = match.boxes;
    expect(box.height).toBeGreaterThan(box.width);
    // The line at a height of 100 runs down the page, 100 points left of its corner.
    expect(box.x + box.width).toBeCloseTo(-100 + 12 * 0.95);
  });
});

describe("splitByMarks and findLeaks", () => {
  it("says which covered texts can still be read elsewhere", () => {
    const areas = findMatches(pages[0], {
      ...NOTHING,
      words: ["98765 43210", "ABCPE1234F"],
    }).flatMap(({ boxes }) => boxes);
    const parts = pages.map((page, index) =>
      splitByMarks(page, index ? [] : areas),
    );
    expect(parts[0].covered).toEqual(["abcpe1234f", "98765 43210"]);
    expect(parts[0].rest).not.toContain("43210");
    expect(parts[0].rest).toContain("91234");
    expect(findLeaks(parts)).toEqual([{ text: "98765 43210", pages: [1] }]);
  });
});
