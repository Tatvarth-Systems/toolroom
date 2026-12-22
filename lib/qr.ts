import { encode } from "uqr";

/** Blank modules around a QR code; the standard asks for four so scanners can find the edges. */
const QUIET_ZONE = 4;

/** How much of a QR code can be damaged and still read: M about 15%, Q 25%, H 30%. */
export type QrStrength = "M" | "Q" | "H";

/** Encodes text as a QR code and returns its grid, true for dark squares, with the blank margin included. */
export const qrGrid = (
  text: string,
  ecc: QrStrength = "M",
): readonly (readonly boolean[])[] =>
  encode(text, { ecc, border: QUIET_ZONE }).data;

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

/** Writes a QR grid as a standalone SVG file. */
export const qrSvg = (
  grid: readonly (readonly boolean[])[],
  dark = "#000",
  light = "#fff",
): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${grid.length} ${grid.length}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${light}"/><path d="${qrPath(grid)}" fill="${dark}"/></svg>`;
