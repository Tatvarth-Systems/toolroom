import type { InkMark, Look, Mark, TextMark } from "../_marks/marks";

/** Strokes of a tick and a cross, straight as from a ruler. */
const SIGNS = {
  tick: [
    [
      [0, 0.55],
      [0.36, 1],
    ],
    [
      [0.36, 1],
      [1, 0],
    ],
  ],
  cross: [
    [
      [0, 0],
      [1, 1],
    ],
    [
      [1, 0],
      [0, 1],
    ],
  ],
} as const satisfies Record<string, InkMark["strokes"]>;

/** Makes a tick or a cross for a small box on a form. */
export const makeSign = (
  sign: keyof typeof SIGNS,
  stroke: string,
): InkMark => ({
  kind: "ink",
  x: 0,
  y: 0,
  width: 11,
  height: sign === "tick" ? 9 : 10,
  strokes: SIGNS[sign],
  stroke,
  thickness: 1.8,
});

/** Makes a filled dot, for forms that ask to mark a circle. */
export const makeDot = (fill: string): Mark => ({
  kind: "shape",
  shape: "oval",
  x: 0,
  y: 0,
  width: 8,
  height: 8,
  thickness: 0,
  fill,
});

/** Makes a text that is ready to be put down. */
export const makeText = (value: string, look: Look): TextMark => ({
  kind: "text",
  lines: [value],
  x: 0,
  y: 0,
  ...look,
});
