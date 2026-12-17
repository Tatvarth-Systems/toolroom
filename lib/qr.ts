import { encode } from "uqr";

/** Blank modules around a QR code; the standard asks for four so scanners can find the edges. */
const QUIET_ZONE = 4;

/** Encodes text as a QR code and returns its grid, true for dark squares, with the blank margin included. */
export const qrGrid = (text: string): readonly (readonly boolean[])[] =>
  encode(text, { ecc: "M", border: QUIET_ZONE }).data;

/** A run of dark squares in one row of a QR code. */
export type QrRun = { x: number; y: number; length: number };

/** Joins neighbouring dark squares into runs, so drawings have no hairline gaps between squares. */
export const qrRuns = (grid: readonly (readonly boolean[])[]): QrRun[] =>
  grid.flatMap((row, y) => {
    const runs: QrRun[] = [];
    row.forEach((dark, x) => {
      const last = runs.at(-1);
      if (!dark) return;
      if (last && last.x + last.length === x) last.length += 1;
      else runs.push({ x, y, length: 1 });
    });
    return runs;
  });

/** Turns a QR grid into SVG path data, one unit per square. */
export const qrPath = (grid: readonly (readonly boolean[])[]): string =>
  qrRuns(grid)
    .map(({ x, y, length }) => `M${x} ${y}h${length}v1h-${length}z`)
    .join("");
