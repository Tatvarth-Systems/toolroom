import {
  decodePDFRawStream,
  PDFArray,
  PDFDict,
  PDFName,
  PDFNumber,
  PDFRawStream,
  type PDFContext,
  type PDFObject,
} from "@cantoo/pdf-lib";

import { name } from "./structure";

/** Filters that hold a picture in a format of its own, which only a picture decoder can read. */
const PICTURE_FILTERS = new Map([
  ["DCTDecode", "jpeg"],
  ["DCT", "jpeg"],
  ["JPXDecode", "jpeg2000"],
  ["CCITTFaxDecode", "fax"],
  ["CCF", "fax"],
  ["JBIG2Decode", "jbig2"],
] as const);

type PictureFormat = "jpeg" | "jpeg2000" | "fax" | "jbig2";

/** Short filter names that are allowed inside page content. */
const SHORT_NAMES: Record<string, string> = {
  AHx: "ASCIIHexDecode",
  A85: "ASCII85Decode",
  LZW: "LZWDecode",
  Fl: "FlateDecode",
  RL: "RunLengthDecode",
};

/** Data of a stream after its filters, and the picture format it is still in, if any. */
export type StreamData = {
  bytes: Uint8Array;
  format?: PictureFormat;
  settings?: PDFDict;
};

/** Reads a number from a dictionary, or gives the fallback. */
export const readNumber = (
  dict: PDFDict | undefined,
  key: string,
  fallback: number,
): number => {
  const value = dict?.lookup(name(key));
  return value instanceof PDFNumber ? value.asNumber() : fallback;
};

/** Lists the filters of a stream by their full names, each with its settings. */
export const filtersOf = (
  dict: PDFDict,
): { filter: string; settings?: PDFDict }[] => {
  /** Reads an entry that may be a single value or a list. */
  const list = (...keys: string[]): (PDFObject | undefined)[] => {
    const value = keys
      .map((key) => dict.lookup(name(key)))
      .find((found) => found !== undefined);
    if (value instanceof PDFArray)
      return value.asArray().map((item) => dict.context.lookup(item));
    return value ? [value] : [];
  };
  const settings = list("DecodeParms", "DP");
  return list("Filter", "F").flatMap((filter, index) => {
    if (!(filter instanceof PDFName)) return [];
    const text = filter.decodeText();
    const own = settings[index];
    return {
      filter: SHORT_NAMES[text] ?? text,
      settings: own instanceof PDFDict ? own : undefined,
    };
  });
};

/** Picks the neighbour that PNG's Paeth rule predicts from. */
const paeth = (left: number, up: number, corner: number): number => {
  const guess = left + up - corner;
  const [a, b, c] = [left, up, corner].map((value) => Math.abs(guess - value));
  return a <= b && a <= c ? left : b <= c ? up : corner;
};

/** Undoes PNG row filters, where every row starts with the number of its filter. */
const undoPng = (
  data: Uint8Array,
  rowBytes: number,
  pixelBytes: number,
): Uint8Array => {
  const rows = Math.ceil(data.length / (rowBytes + 1));
  const result = new Uint8Array(rows * rowBytes);
  for (let row = 0; row < rows; row += 1) {
    const from = row * (rowBytes + 1);
    const to = row * rowBytes;
    const kind = data[from];
    for (let index = 0; index < rowBytes; index += 1) {
      const raw = data[from + 1 + index] ?? 0;
      const left = index >= pixelBytes ? result[to + index - pixelBytes] : 0;
      const up = row ? result[to + index - rowBytes] : 0;
      const corner =
        row && index >= pixelBytes
          ? result[to + index - rowBytes - pixelBytes]
          : 0;
      result[to + index] =
        raw +
        (kind === 1
          ? left
          : kind === 2
            ? up
            : kind === 3
              ? (left + up) >> 1
              : kind === 4
                ? paeth(left, up, corner)
                : 0);
    }
  }
  return result;
};

/** Undoes the TIFF predictor for whole-byte samples, where each one is the difference to its left neighbour. */
const undoTiff = (
  data: Uint8Array,
  rowBytes: number,
  pixelBytes: number,
): Uint8Array => {
  const result = data.slice();
  for (let start = 0; start < result.length; start += rowBytes) {
    const end = Math.min(start + rowBytes, result.length);
    for (let index = start + pixelBytes; index < end; index += 1)
      result[index] += result[index - pixelBytes];
  }
  return result;
};

/** Undoes the step that prepares data for better packing. pdf-lib unpacks streams but skips this. */
const undoPredictor = (
  data: Uint8Array,
  settings: PDFDict | undefined,
): Uint8Array => {
  const predictor = readNumber(settings, "Predictor", 1);
  if (predictor < 2) return data;
  const colors = readNumber(settings, "Colors", 1);
  const bits = readNumber(settings, "BitsPerComponent", 8);
  const rowBytes = Math.ceil(
    (readNumber(settings, "Columns", 1) * colors * bits) / 8,
  );
  const pixelBytes = Math.max(1, (colors * bits) >> 3);
  if (predictor >= 10) return undoPng(data, rowBytes, pixelBytes);
  if (bits !== 8) throw new Error("Unsupported predictor");
  return undoTiff(data, rowBytes, pixelBytes);
};

/** Unpacks a stream, stopping at a picture format. Throws when a filter is unknown or the data is broken. */
export const readStream = (stream: PDFRawStream): StreamData => {
  let bytes = stream.contents;
  for (const { filter, settings } of filtersOf(stream.dict)) {
    const format = PICTURE_FILTERS.get(filter as "DCT");
    if (format) return { bytes, format, settings };
    const { context } = stream.dict;
    const step = context.obj({ Filter: filter }) as PDFDict;
    if (settings) step.set(name("DecodeParms"), settings);
    bytes = undoPredictor(
      decodePDFRawStream(PDFRawStream.of(step, bytes)).decode(),
      filter === "FlateDecode" || filter === "LZWDecode" ? settings : undefined,
    );
  }
  return { bytes };
};

/** Prepares rows of samples for packing with the PNG filter that suits each row best. */
const applyPng = (
  data: Uint8Array,
  rowBytes: number,
  pixelBytes: number,
): Uint8Array => {
  const rows = data.length / rowBytes;
  const result = new Uint8Array(rows * (rowBytes + 1));
  const tries = [0, 1, 2, 4].map((kind) => ({
    kind,
    row: new Uint8Array(rowBytes),
  }));
  for (let row = 0; row < rows; row += 1) {
    const start = row * rowBytes;
    let best = tries[0];
    let least = Infinity;
    for (const attempt of tries) {
      let sum = 0;
      for (let index = 0; index < rowBytes; index += 1) {
        const at = start + index;
        const left = index >= pixelBytes ? data[at - pixelBytes] : 0;
        const up = row ? data[at - rowBytes] : 0;
        const corner =
          row && index >= pixelBytes ? data[at - rowBytes - pixelBytes] : 0;
        const value =
          (data[at] -
            (attempt.kind === 1
              ? left
              : attempt.kind === 2
                ? up
                : attempt.kind === 4
                  ? paeth(left, up, corner)
                  : 0)) &
          255;
        attempt.row[index] = value;
        sum += value < 128 ? value : 256 - value;
      }
      if (sum < least) [least, best] = [sum, attempt];
    }
    result[row * (rowBytes + 1)] = best.kind;
    result.set(best.row, row * (rowBytes + 1) + 1);
  }
  return result;
};

/** Packs samples of one byte without loss, with or without row filters, whichever comes out smaller. */
export const packSamples = (
  context: PDFContext,
  data: Uint8Array,
  width: number,
  colors: number,
): { bytes: Uint8Array; settings?: PDFDict } => {
  const plain = context.flateStream(data).contents;
  const filtered = context.flateStream(
    applyPng(data, width * colors, colors),
  ).contents;
  if (plain.length <= filtered.length) return { bytes: plain };
  return {
    bytes: filtered,
    settings: context.obj({
      Predictor: 15,
      Colors: colors,
      BitsPerComponent: 8,
      Columns: width,
    }) as PDFDict,
  };
};
