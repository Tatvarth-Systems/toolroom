import { describe, expect, it } from "vitest";

import { isVisualOrder, toLogicalOrder } from "./devanagari";
import type { PageText, Piece } from "./page-text";
import { findPageTables, joinBlocks, readTable } from "./tables";

/** Makes a page from rows of texts, each with its place across; `step` is the distance between rows. */
const makePage = (
  rows: readonly [number, string][][],
  step = 16,
): PageText => ({
  width: 600,
  height: 800,
  layers: [
    {
      angle: 0,
      pieces: rows.flatMap((row, index) =>
        row.map(([left, text]): Piece => ({
          text,
          left,
          right: left + text.length * 5,
          baseline: 100 + index * step,
          size: 10,
        })),
      ),
    },
  ],
  across: [],
  down: [],
});

const HEAD: [number, string][] = [
  [40, "Date"],
  [120, "Details"],
  [300, "Amount"],
];

describe("tables", () => {
  it("joins a table over two pages and keeps its header once", () => {
    const pages = [
      [
        HEAD,
        [
          [40, "01/04/24"],
          [120, "Rent"],
          [300, "500.00"],
        ],
        [
          [40, "02/04/24"],
          [120, "Food"],
          [300, "20.00"],
        ],
      ],
      [
        HEAD,
        [
          [40, "03/04/24"],
          [120, "Bus"],
          [300, "5.00"],
        ],
        [
          [40, "04/04/24"],
          [120, "Tea"],
          [300, "2.00"],
        ],
      ],
    ] as [number, string][][][];
    const tables = joinBlocks(
      pages.map((rows, page) => findPageTables(makePage(rows), page)),
    );
    expect(tables).toHaveLength(1);
    const rows = readTable(tables[0], tables[0].cuts);
    expect(rows).toHaveLength(5);
    expect(rows[3]).toEqual(["03/04/24", "Bus", "5.00"]);
  });

  it("adds a wrapped line to its row, unless rows are to stay as they are", () => {
    const [table] = joinBlocks([
      findPageTables(
        makePage([
          HEAD,
          [
            [40, "01/04/24"],
            [120, "Rent for the"],
            [300, "500.00"],
          ],
          [[120, "month of April"]],
          [
            [40, "02/04/24"],
            [120, "Food"],
            [300, "20.00"],
          ],
        ]),
        0,
      ),
    ]);
    expect(readTable(table, table.cuts)[1][1]).toBe(
      "Rent for the month of April",
    );
    expect(readTable(table, table.cuts, { wrap: false })).toHaveLength(4);
  });
});

describe("devanagari", () => {
  it("puts letters stored in the order of the drawing into the spoken order", () => {
    const drawn = "िकसी अिधकार प्रितबंध शतोर्ं कमर्चारी";
    expect(isVisualOrder(drawn)).toBe(true);
    expect(toLogicalOrder(drawn)).toBe("किसी अधिकार प्रतिबंध शर्तों कर्मचारी");
  });

  it("leaves text alone that is stored properly", () => {
    expect(isVisualOrder("किसी अधिकार प्रतिबंध कर्मचारी")).toBe(false);
  });
});
