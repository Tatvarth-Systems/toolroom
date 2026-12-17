import type { Barcode } from "@/lib/barcode";

/** Everything on a label is placed in millimetres from its top left corner, so screen, picture and PDF match. */
export type LabelText = {
  text: string;
  /** Centre of the text. */
  x: number;
  /** Baseline of the text. */
  y: number;
  size: number;
  bold: boolean;
};

export type LabelLayout = {
  width: number;
  height: number;
  /** Width of the thinnest bar. */
  module: number;
  bars: readonly { x: number; y: number; width: number; height: number }[];
  texts: readonly LabelText[];
  /** How tall the bars are, not counting the longer ones of an EAN or UPC code. */
  barHeight: number;
};

export type LabelEntry = { barcode: Barcode; name: string; price: string };

/** Bar width GS1 calls 100% for EAN and UPC codes. */
export const NORMAL_MODULE = 0.33;
/** Wider bars than this gain nothing on a product label. */
const MAX_MODULE = 0.4;
/** Taller bars than this only waste paper. */
const MAX_BAR_HEIGHT = 25;
/** One dot of a 203 dpi label printer, the usual kind. Bars that aren't whole dots come out uneven. */
const PRINTER_DOT = 0.125;
/** Height of the bars on single pictures, close to GS1's normal size. */
const PICTURE_BAR_HEIGHT = 22;
/** Average width of a letter as a share of its size, on the generous side. */
const LETTER = 0.56;

/** Keeps a number between two others. */
const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));

/** Shortens text to fit a width, as no label has room to wrap. */
const fit = (text: string, size: number, width: number): string => {
  const room = Math.floor(width / (size * LETTER));
  const letters = [...text];
  return letters.length <= room
    ? text
    : `${letters
        .slice(0, Math.max(1, room - 1))
        .join("")
        .trimEnd()}…`;
};

/** Picks the width of the thinnest bar: as wide as the label allows, in whole dots on a label printer. */
export const moduleFor = (
  barcode: Barcode,
  width: number,
  dots: boolean,
): number => {
  const widest = Math.min(MAX_MODULE, width / barcode.modules);
  return dots && widest >= PRINTER_DOT
    ? Math.floor(widest / PRINTER_DOT + 1e-9) * PRINTER_DOT
    : widest;
};

/** Places a name, barcode, its digits and a price on a label of the given size. */
export const layoutLabel = (
  { barcode, name, price }: LabelEntry,
  width: number,
  height: number,
  module: number,
): LabelLayout => {
  const centre = width / 2;
  const pad = clamp(height * 0.05, 0.8, 2);
  const inner = width - pad * 2;
  const isText = barcode.format === "code128";
  const nameSize = clamp(height * 0.1, 1.9, 3.2);
  const priceSize = clamp(height * 0.12, 2.1, 4);
  const codeSize = isText
    ? Math.min(
        clamp(height * 0.09, 1.8, 3),
        inner / (barcode.text.length * LETTER),
      )
    : module * 9;

  const above = name ? nameSize * 1.35 : 0;
  const line = codeSize * (isText ? 1.4 : 1.25);
  const below = line + (price ? priceSize * 1.2 : 0);
  const barHeight = clamp(height - pad * 2 - above - below, 1, MAX_BAR_HEIGHT);
  // Whatever is left over goes evenly above and below.
  const top = Math.max(pad, (height - above - below - barHeight) / 2);
  const barTop = top + above;
  const barBottom = barTop + barHeight;
  // Starting between two printer dots would make some bars a dot wider than others.
  const left =
    Math.round((width - barcode.modules * module) / 2 / PRINTER_DOT) *
    PRINTER_DOT;
  const codeLine = barBottom + codeSize * (isText ? 1.1 : 1);

  return {
    width,
    height,
    module,
    barHeight,
    bars: barcode.bars.map((bar) => ({
      x: left + bar.x * module,
      y: barTop,
      width: bar.width * module,
      height: barHeight + (bar.guard ? module * 5 : 0),
    })),
    texts: [
      ...(name
        ? [
            {
              text: fit(name, nameSize, inner),
              x: centre,
              y: top + nameSize * 0.85,
              size: nameSize,
              bold: false,
            },
          ]
        : []),
      ...barcode.labels.map((label) => ({
        text: label.text,
        x: left + label.x * module,
        y: codeLine,
        size: codeSize,
        bold: false,
      })),
      ...(price
        ? [
            {
              text: fit(price, priceSize, inner),
              x: centre,
              y: barBottom + line + priceSize * 0.95,
              size: priceSize,
              bold: true,
            },
          ]
        : []),
    ],
  };
};

/** Lays out one barcode at its normal size, for a picture to place in a design. */
export const layoutPicture = (entry: LabelEntry): LabelLayout => {
  const { barcode, name, price } = entry;
  return layoutLabel(
    entry,
    barcode.modules * NORMAL_MODULE,
    PICTURE_BAR_HEIGHT + 7.5 + (name ? 5 : 0) + (price ? 5 : 0),
    NORMAL_MODULE,
  );
};

/** Shortens a measurement for a file. */
const short = (value: number): string => String(Number(value.toFixed(3)));

/** Draws the bars as one SVG path. */
export const barsPath = (layout: LabelLayout): string =>
  layout.bars
    .map(
      ({ x, y, width, height }) =>
        `M${short(x)} ${short(y)}h${short(width)}v${short(height)}h-${short(width)}z`,
    )
    .join("");

export const FONT = "Inter, Arial, Helvetica, sans-serif";

/** Makes text safe to put inside an SVG file. */
const escapeXml = (text: string): string =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

/** Writes a label as a standalone SVG file at its real size. */
export const toSvg = (layout: LabelLayout): string => {
  const texts = layout.texts
    .map(
      ({ text, x, y, size, bold }) =>
        `<text x="${short(x)}" y="${short(y)}" font-size="${short(size)}"${bold ? ' font-weight="600"' : ""}>${escapeXml(text)}</text>`,
    )
    .join("");
  const [width, height] = [short(layout.width), short(layout.height)];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}mm" height="${height}mm" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#fff"/><path d="${barsPath(layout)}" fill="#000"/><g font-family="${FONT}" text-anchor="middle" fill="#000">${texts}</g></svg>`;
};
