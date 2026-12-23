import { round } from "@/lib/color";

import { px } from "../_kit/css";

/** Top left, top right, bottom right, bottom left: the order CSS uses. */
export type Corners = readonly [number, number, number, number];
export type Unit = "px" | "%";

/** Where the curves meet on each side, in percent from the left or from the top. */
export type Blob = { top: number; right: number; bottom: number; left: number };

/** Leaves out values that CSS fills in by itself. */
const shorten = ([a, b, c, d]: readonly string[]): string => {
  if (b !== d) return [a, b, c, d].join(" ");
  if (a !== c) return [a, b, c].join(" ");
  return a === b ? a : `${a} ${b}`;
};

/** Writes a length in the chosen unit. */
const length = (value: number, unit: Unit): string =>
  unit === "px" ? px(value) : value ? `${round(value, 1)}%` : "0";

/** Writes four corners as a border-radius value. */
export const cornersValue = (corners: Corners, unit: Unit): string =>
  shorten(corners.map((corner) => length(corner, unit)));

/** Returns the corners of a box inside, so that both curves share a center. */
export const innerCorners = (corners: Corners, gap: number): Corners => {
  const [a, b, c, d] = corners.map((corner) => Math.max(0, corner - gap));
  return [a, b, c, d];
};

/** Returns how far each corner of a blob reaches sideways and downwards. */
const blobRadii = ({ top, right, bottom, left }: Blob) => ({
  across: [top, 100 - top, 100 - bottom, bottom],
  down: [left, right, 100 - right, 100 - left],
});

/** Writes a blob as a border-radius value. */
export const blobValue = (blob: Blob): string => {
  const { across, down } = blobRadii(blob);
  const [first, second] = [across, down].map((list) =>
    shorten(list.map((value) => length(value, "%"))),
  );
  return `${first} / ${second}`;
};

/** Draws a blob as an SVG file, for programs that don't read CSS. */
export const blobSvg = (
  blob: Blob,
  width: number,
  height: number,
  color: string,
): string => {
  /** Converts a share of the width. */
  const x = (percent: number) => round((percent / 100) * width, 2);
  /** Converts a share of the height. */
  const y = (percent: number) => round((percent / 100) * height, 2);
  const { across, down } = blobRadii(blob);
  const [tl, tr, br, bl] = across.map(
    (value, index) => `A${x(value)} ${y(down[index])} 0 0 1`,
  );
  const path = `M0 ${y(blob.left)}${tl} ${x(blob.top)} 0${tr} ${width} ${y(blob.right)}${br} ${x(blob.bottom)} ${height}${bl} 0 ${y(blob.left)}z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><path d="${path}" fill="${color}"/></svg>\n`;
};

/** Makes a random blob without sharp ends. */
export const randomBlob = (random: () => number): Blob => {
  /** Picks a point between a quarter and three quarters of a side. */
  const pick = () => Math.round(25 + random() * 50);
  return { top: pick(), right: pick(), bottom: pick(), left: pick() };
};
