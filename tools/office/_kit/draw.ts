/** A finished picture as SVG markup, in pixels. */
export type Drawing = { svg: string; width: number; height: number };

/** Measures the width of a text in pixels. */
export type Measure = (text: string, size: number, isBold?: boolean) => number;

export const INK = "#1c1917";
export const MUTED = "#57534e";
export const LINE = "#d6d3d1";
export const FAINT = "#f5f5f4";

/** Soft fills with a line and a text colour that can be read on them, also when printed in grey. */
export const COLORS = [
  { name: "Orange", fill: "#ffedd5", line: "#ea580c", ink: "#7c2d12" },
  { name: "Blue", fill: "#dbeafe", line: "#2563eb", ink: "#1e3a8a" },
  { name: "Violet", fill: "#ede9fe", line: "#7c3aed", ink: "#4c1d95" },
  { name: "Green", fill: "#dcfce7", line: "#16a34a", ink: "#14532d" },
  { name: "Pink", fill: "#fce7f3", line: "#db2777", ink: "#831843" },
  { name: "Yellow", fill: "#fef9c3", line: "#ca8a04", ink: "#713f12" },
  { name: "Teal", fill: "#ccfbf1", line: "#0d9488", ink: "#134e4a" },
  { name: "Grey", fill: "#e7e5e4", line: "#57534e", ink: "#292524" },
] as const;

/** Picks a colour by number, starting over at the end of the list. */
export const colorOf = (index: number) => COLORS[index % COLORS.length];

/** Guesses the width of a text without a browser. */
export const roughMeasure: Measure = (text, size, isBold) =>
  text.length * size * (isBold ? 0.58 : 0.54);

/** Makes text safe to put into SVG markup, without the control characters XML forbids. */
export const escapeXml = (text: string): string =>
  text

    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .replace(
      /[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g,
      "",
    )
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/** Shortens a text with an ellipsis so that it fits a width. */
export const fitText = (
  text: string,
  width: number,
  size: number,
  measure: Measure,
  isBold = false,
): string => {
  if (measure(text, size, isBold) <= width) return text;
  const letters = [...text];
  let [low, high] = [0, letters.length];
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    const part = `${letters.slice(0, middle).join("").trimEnd()}…`;
    if (measure(part, size, isBold) <= width) low = middle;
    else high = middle - 1;
  }
  return low ? `${letters.slice(0, low).join("").trimEnd()}…` : "";
};

/** Breaks a text into lines at spaces; the last allowed line is shortened. */
export const wrapText = (
  text: string,
  width: number,
  size: number,
  most: number,
  measure: Measure,
  isBold = false,
): string[] => {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  while (words.length && lines.length < most) {
    if (lines.length === most - 1) {
      lines.push(fitText(words.join(" "), width, size, measure, isBold));
      break;
    }
    let line = words.shift() ?? "";
    while (
      words.length &&
      measure(`${line} ${words[0]}`, size, isBold) <= width
    )
      line += ` ${words.shift()}`;
    lines.push(fitText(line, width, size, measure, isBold));
  }
  return lines;
};

/** Writes a line of text; y is its baseline. */
export const textAt = (
  text: string,
  x: number,
  y: number,
  {
    size = 12,
    color = INK,
    bold = false,
    anchor = "start",
  }: {
    size?: number;
    color?: string;
    bold?: boolean;
    anchor?: "start" | "middle" | "end";
  } = {},
): string =>
  text &&
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}"${bold ? ' font-weight="600"' : ""}${anchor === "start" ? "" : ` text-anchor="${anchor}"`}>${escapeXml(text)}</text>`;

/** Draws a rectangle. */
export const rectAt = (
  x: number,
  y: number,
  width: number,
  height: number,
  fill: string,
  extra = "",
): string =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}"${extra && ` ${extra}`}/>`;

/** Draws a line from one point to another. */
export const lineAt = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color = LINE,
  extra = "",
): string =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" fill="none"${extra && ` ${extra}`}/>`;

/** Puts parts together into a picture on white paper. */
export const makeDrawing = (
  parts: readonly string[],
  width: number,
  height: number,
): Drawing => {
  const [w, h] = [Math.ceil(width), Math.ceil(height)];
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans', sans-serif">${rectAt(0, 0, w, h, "#fff")}${parts.join("")}</svg>`,
    width: w,
    height: h,
  };
};

export const PAPERS = {
  a4: { label: "A4", short: 210, long: 297, css: "A4" },
  a3: { label: "A3", short: 297, long: 420, css: "A3" },
  letter: { label: "US Letter", short: 215.9, long: 279.4, css: "letter" },
} as const;
export type Paper = keyof typeof PAPERS;
const PAPER_MARGIN = 10;
/** Millimetres of a CSS pixel. */
const PIXEL = 25.4 / 96;

/** Fits a picture on one sheet, turned the way that shows it larger, and never blown up. */
export const fitPaper = ({ width, height }: Drawing, paper: Paper) => {
  const { short, long } = PAPERS[paper];
  /** Finds the scale on a sheet of this size; a little height is spared so no second page appears. */
  const scaleOn = (sheetWidth: number, sheetHeight: number) =>
    Math.min(
      (sheetWidth - 2 * PAPER_MARGIN) / (width * PIXEL),
      (sheetHeight - 2 * PAPER_MARGIN - 2) / (height * PIXEL),
      1.25,
    );
  const [upright, across] = [scaleOn(short, long), scaleOn(long, short)];
  const isLandscape = across > upright;
  const scale = Math.max(upright, across);
  return {
    isLandscape,
    scale,
    margin: PAPER_MARGIN,
    width: width * PIXEL * scale,
    height: height * PIXEL * scale,
  };
};
