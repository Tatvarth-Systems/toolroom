import {
  PDFArray,
  PDFDict,
  PDFHexString,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFString,
  type PDFContext,
  type PDFObject,
} from "@cantoo/pdf-lib";

import { readFunction } from "./functions";
import { readNumber, readStream } from "./stream-data";
import { name, readDict } from "./structure";

/** A way of writing colors as numbers. */
export type ColorSpace = {
  kind: "gray" | "rgb" | "cmyk" | "lab" | "indexed" | "tint" | "pattern";
  /** How many numbers make a color. */
  parts: number;
  /** The color that applies until another one is set. */
  start: number[];
  /** Gives red, green and blue from 0 to 1. */
  toRgb: (values: readonly number[]) => number[];
  /** What the file calls it, for use in another place. */
  object: PDFObject;
  /** The space that the colors of a palette are in. */
  base?: ColorSpace;
};

/** Gives the brightness of a color, from 0 for black to 1 for white, the way black and white television did. */
export const brightness = ([red, green, blue]: readonly number[]): number =>
  Math.min(1, Math.max(0, 0.299 * red + 0.587 * green + 0.114 * blue));

/** Mixes printing inks the simple way that the PDF standard describes. */
const cmykToRgb = ([c, m, y, k]: readonly number[]): number[] =>
  [c, m, y].map((ink) => 1 - Math.min(1, ink + k));

/** Turns Lab into red, green and blue. The white point is taken as D50, which print files use. */
const labToRgb = ([lightness, a, b]: readonly number[]): number[] => {
  const middle = (lightness + 16) / 116;
  const [x, y, z] = [middle + a / 500, middle, middle - b / 200].map((part) =>
    part > 6 / 29 ? part ** 3 : (108 / 841) * (part - 4 / 29),
  );
  const [X, Z] = [x * 0.9642, z * 0.8249];
  return [
    3.1339 * X - 1.6169 * y - 0.4906 * Z,
    -0.9788 * X + 1.9161 * y + 0.0335 * Z,
    0.0719 * X - 0.229 * y + 1.4052 * Z,
  ].map((light) => {
    const value = Math.min(1, Math.max(0, light));
    return value <= 0.0031308
      ? 12.92 * value
      : 1.055 * value ** (1 / 2.4) - 0.055;
  });
};

/** Makes one of the three plain spaces. */
const plain = (
  kind: "gray" | "rgb" | "cmyk",
  object: PDFObject,
): ColorSpace => ({
  kind,
  parts: { gray: 1, rgb: 3, cmyk: 4 }[kind],
  start: { gray: [0], rgb: [0, 0, 0], cmyk: [0, 0, 0, 1] }[kind],
  toRgb:
    kind === "gray"
      ? ([value]) => [value, value, value]
      : kind === "rgb"
        ? (values) => [...values]
        : cmykToRgb,
  object,
});

const PLAIN_NAMES: Record<string, "gray" | "rgb" | "cmyk"> = {
  DeviceGray: "gray",
  G: "gray",
  CalGray: "gray",
  DeviceRGB: "rgb",
  RGB: "rgb",
  CalRGB: "rgb",
  DeviceCMYK: "cmyk",
  CMYK: "cmyk",
};

const PLAIN_PARTS: Record<number, "gray" | "rgb" | "cmyk"> = {
  1: "gray",
  3: "rgb",
  4: "cmyk",
};

/** Reads the bytes of a palette, which is a text or a stream. */
const readPalette = (value: PDFObject | undefined): Uint8Array => {
  if (value instanceof PDFString || value instanceof PDFHexString)
    return value.asBytes();
  if (value instanceof PDFRawStream) return readStream(value).bytes;
  throw new Error("Unknown palette");
};

/** Reads a color space, by definition or by the name that a page's resources give it. Throws when it is unknown. */
export const readColorSpace = (
  context: PDFContext,
  object: PDFObject | undefined,
  resources?: PDFDict,
): ColorSpace => {
  const value = object && context.lookup(object);
  if (value instanceof PDFName) {
    const text = value.decodeText();
    if (PLAIN_NAMES[text]) return plain(PLAIN_NAMES[text], name(text));
    if (text === "Pattern")
      return {
        kind: "pattern",
        parts: 0,
        start: [],
        toRgb: () => [0, 0, 0],
        object: value,
      };
    const own = readDict(resources, "ColorSpace")?.get(value);
    if (own) return readColorSpace(context, own);
  }
  if (!(value instanceof PDFArray)) throw new Error("Unknown color space");
  const family = value.lookup(0);
  const kind = family instanceof PDFName ? family.decodeText() : "";
  if (PLAIN_NAMES[kind]) return plain(PLAIN_NAMES[kind], object!);
  if (kind === "ICCBased") {
    const profile = value.lookup(1);
    const parts =
      profile instanceof PDFRawStream ? readNumber(profile.dict, "N", 0) : 0;
    if (PLAIN_PARTS[parts]) return plain(PLAIN_PARTS[parts], object!);
  }
  if (kind === "Lab")
    return {
      kind: "lab",
      parts: 3,
      start: [0, 0, 0],
      toRgb: labToRgb,
      object: object!,
    };
  if (kind === "Pattern")
    return {
      ...readColorSpace(context, value.get(1), resources),
      kind: "pattern",
      object: object!,
    };
  if (kind === "Indexed" || kind === "I") {
    const base = readColorSpace(context, value.get(1), resources);
    const palette = readPalette(value.lookup(3));
    const last = value.lookup(2);
    const most = last instanceof PDFNumber ? last.asNumber() : 255;
    return {
      kind: "indexed",
      parts: 1,
      start: [0],
      toRgb: ([index]) => {
        const at = Math.min(most, Math.max(0, Math.round(index))) * base.parts;
        const entry = [...palette.subarray(at, at + base.parts)].map(
          (item) => item / 255,
        );
        return base.toRgb(
          base.kind === "lab"
            ? [entry[0] * 100, entry[1] * 255 - 128, entry[2] * 255 - 128]
            : entry,
        );
      },
      object: object!,
      base,
    };
  }
  if (kind === "Separation" || kind === "DeviceN") {
    const names = value.lookup(1);
    const parts = names instanceof PDFArray ? names.size() : 1;
    const base = readColorSpace(context, value.get(2), resources);
    const tint = readFunction(context, value.get(3));
    return {
      kind: "tint",
      parts,
      start: new Array<number>(parts).fill(1),
      toRgb: (values) => base.toRgb(tint(values)),
      object: object!,
    };
  }
  throw new Error("Unknown color space");
};
