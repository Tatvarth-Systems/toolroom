import {
  INK,
  lineAt,
  MUTED,
  rectAt,
  textAt,
  type Drawing,
} from "@/tools/office/_kit/draw";
import { makeSheet, sheetSize } from "@/tools/office/_kit/sheet";

import type { Line } from "./logic";

const [WIDTH, HEIGHT] = sheetSize("a4", false);
const MARGIN = 12;
const TOP = 36;
const ROW = 4.9;
const COLUMNS = 4;
const ROWS = Math.floor((HEIGHT - TOP - MARGIN - 8) / ROW);
const GAP = 5;
const COLUMN = (WIDTH - 2 * MARGIN - (COLUMNS - 1) * GAP) / COLUMNS;

/** Draws the chart on as many A4 pages as it needs, four columns on each. */
export const chartSheets = (
  lines: readonly Line[],
  title: string,
  note: string,
): Drawing[] => {
  const onPage = ROWS * COLUMNS;
  const pages = Math.ceil(lines.length / onPage);
  return Array.from({ length: pages }, (_, page) => {
    const part = lines.slice(page * onPage, (page + 1) * onPage);
    const columns = Math.ceil(part.length / ROWS);
    return makeSheet(
      [
        textAt(title, MARGIN, 18, { size: 6, bold: true }),
        textAt(note, MARGIN, 25, { size: 3.4, color: MUTED }),
        textAt(`Page ${page + 1} of ${pages}`, WIDTH - MARGIN, 18, {
          size: 3.4,
          color: MUTED,
          anchor: "end",
        }),
        ...Array.from({ length: columns }, (_, column) => {
          const x = MARGIN + column * (COLUMN + GAP);
          return [
            textAt("Dip, cm", x + 15, TOP - 3, {
              size: 3.2,
              bold: true,
              anchor: "end",
            }),
            textAt("Litres", x + COLUMN - 1, TOP - 3, {
              size: 3.2,
              bold: true,
              anchor: "end",
            }),
            lineAt(x, TOP - 1.2, x + COLUMN, TOP - 1.2, INK),
          ].join("");
        }),
        ...part.map(({ dip, litres }, index) => {
          const row = index % ROWS;
          const x = MARGIN + Math.floor(index / ROWS) * (COLUMN + GAP);
          const y = TOP + row * ROW;
          return `<g data-line="">${row % 2 ? rectAt(x, y - 0.6, COLUMN, ROW, "#f5f5f4") : ""}${textAt((dip / 10).toFixed(1), x + 15, y + 3, { size: 3.4, anchor: "end" })}${textAt(litres.toFixed(0), x + COLUMN - 1, y + 3, { size: 3.4, anchor: "end" })}</g>`;
        }),
        textAt(
          "Calculated from the dimensions. Not a certified calibration chart.",
          MARGIN,
          HEIGHT - MARGIN + 2,
          { size: 3.2, color: MUTED },
        ),
      ],
      WIDTH,
      HEIGHT,
    );
  });
};
