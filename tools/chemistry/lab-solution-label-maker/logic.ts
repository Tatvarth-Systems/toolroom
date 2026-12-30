import { addMonths, formatDay, parseDay } from "@/lib/dates";
import { qrGrid, qrPath } from "@/lib/qr";
import {
  lineAt,
  textAt,
  wrapText,
  type Measure,
} from "@/tools/office/_kit/draw";
import { short } from "@/tools/office/_kit/sheet";

import type { LabelStock } from "../_kit/label-sheet";

export const SPANS = [
  { value: "days", label: "Days" },
  { value: "weeks", label: "Weeks" },
  { value: "months", label: "Months" },
] as const;
export type Span = (typeof SPANS)[number]["value"];

/** Finds the last day of use; undefined without a date or a length. */
export const expiryOf = (
  made: string,
  count: number | undefined,
  span: Span,
): string | undefined => {
  const day = parseDay(made);
  if (day === undefined || !count) return undefined;
  return formatDay(
    span === "months"
      ? addMonths(day, count)
      : day + count * (span === "weeks" ? 7 : 1),
  );
};

export type Bottle = {
  name: string;
  strength: string;
  lot: string;
  /** Day of preparation as people read it. */
  made: string;
  expiry?: string;
  by: string;
  storage: string;
  hazard: string;
  lab: string;
};

/** Writes everything on a label as plain text, for the QR code and for a log. */
export const bottleText = (bottle: Bottle): string =>
  [
    [bottle.name, bottle.strength].filter(Boolean).join(" "),
    bottle.lot && `Lot: ${bottle.lot}`,
    bottle.made && `Prepared: ${bottle.made}`,
    bottle.expiry && `Use by: ${bottle.expiry}`,
    bottle.by && `By: ${bottle.by}`,
    bottle.storage && `Store: ${bottle.storage}`,
    bottle.hazard && `Hazard: ${bottle.hazard}`,
    bottle.lab,
  ]
    .filter(Boolean)
    .join("\n");

export type DrawnBottle = { svg: string; fits: boolean; size: number };

const LEADING = 1.24;
const LEAST_SIZE = 1.5;
/** Smallest square of a QR code in millimetres that phones and office printers manage well. */
const LEAST_SQUARE = 0.33;

/** Draws a label with one letter size, or gives nothing if it gets too high. */
const layOut = (
  bottle: Bottle,
  { width, height }: Pick<LabelStock, "width" | "height">,
  size: number,
  code: { path: string; count: number; side: number } | undefined,
  measure: Measure,
) => {
  const pad = Math.max(1.8, Math.min(4, height * 0.06));
  const parts: string[] = [];
  let y = pad;
  const right = code ? width - pad - code.side : width - pad;
  if (code)
    parts.push(
      `<svg x="${short(right)}" y="${short(height - pad - code.side)}" width="${short(code.side)}" height="${short(code.side)}" viewBox="0 0 ${code.count} ${code.count}" shape-rendering="crispEdges"><path d="${code.path}"/></svg>`,
    );
  /** Writes wrapped text; beside the code the line is shorter. */
  const write = (
    text: string,
    letter: number,
    style: { bold?: boolean; color?: string } = {},
  ) => {
    const words = text.trim();
    let rest = words;
    while (rest) {
      const isBeside = code && y + letter * LEADING > height - pad - code.side;
      const room = (isBeside ? right - 1 : width - pad) - pad;
      const [line] = wrapText(rest, room, letter, 2, measure, style.bold);
      y += letter * LEADING;
      parts.push(
        textAt(line, pad, short(y - letter * 0.3), {
          size: short(letter),
          ...style,
        }),
      );
      if (line.endsWith("…")) break;
      rest = rest.slice(line.length).trim();
    }
  };
  write(bottle.name, size * 1.55, { bold: true });
  if (bottle.strength) write(bottle.strength, size * 1.55, { bold: true });
  y += size * 0.25;
  parts.push(lineAt(pad, short(y), width - pad, short(y), "#1c1917"));
  y += size * 0.25;
  if (bottle.lot) write(`Lot: ${bottle.lot}`, size);
  if (bottle.made) write(`Prepared: ${bottle.made}`, size);
  if (bottle.expiry) write(`Use by: ${bottle.expiry}`, size, { bold: true });
  if (bottle.by) write(`By: ${bottle.by}`, size);
  if (bottle.storage) write(`Store: ${bottle.storage}`, size);
  if (bottle.hazard)
    write(bottle.hazard, size, { bold: true, color: "#c00000" });
  if (bottle.lab) write(bottle.lab, size * 0.9);
  return { svg: parts.join(""), isRoomy: y <= height - pad + 0.01 };
};

/** Draws the label of a bottle with letters as large as the space allows. */
export const drawBottle = (
  bottle: Bottle,
  stock: Pick<LabelStock, "width" | "height">,
  hasCode: boolean,
  measure: Measure,
): DrawnBottle & { hasCode: boolean } => {
  const grid = hasCode ? qrGrid(bottleText(bottle)) : undefined;
  const side = grid
    ? Math.min(28, Math.max(stock.height * 0.45, grid.length * LEAST_SQUARE))
    : 0;
  // A code that covers most of a tiny label leaves no room to read it.
  const code =
    grid && side <= stock.height * 0.75 && side <= stock.width * 0.45
      ? { path: qrPath(grid), count: grid.length, side }
      : undefined;
  const most = Math.min(5, stock.height / 9);
  for (let size = most; size >= LEAST_SIZE - 0.001; size -= 0.1) {
    const drawn = layOut(bottle, stock, size, code, measure);
    if (drawn.isRoomy)
      return { svg: drawn.svg, fits: true, size, hasCode: Boolean(code) };
  }
  return {
    svg: layOut(bottle, stock, LEAST_SIZE, code, measure).svg,
    fits: false,
    size: LEAST_SIZE,
    hasCode: Boolean(code),
  };
};
