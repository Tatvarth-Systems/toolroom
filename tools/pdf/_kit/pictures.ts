import {
  PDFArray,
  PDFDict,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  type PDFContext,
  type PDFObject,
} from "@cantoo/pdf-lib";

import { readColorSpace, type ColorSpace } from "./color-space";
import { reachable } from "./document";
import { readNumbers } from "./functions";
import { encodeGrayJpeg, readJpegHeader } from "./jpeg";
import { shrinkPixels, takeChannels, type Codec, type Pixels } from "./pixels";
import { packSamples, readNumber, readStream } from "./stream-data";
import { name, readArray, readName } from "./structure";

/** A picture stored in a file. */
export type Picture = {
  ref: PDFRef;
  stream: PDFRawStream;
  width: number;
  height: number;
  /** Whether it says how see-through another picture is. */
  isMask: boolean;
};

/** Lists the pictures that the file uses. */
export const listPictures = (context: PDFContext): Picture[] => {
  const { Root } = context.trailerInfo;
  const found: Picture[] = [];
  const masks = new Set<PDFObject>();
  for (const ref of reachable(context, [Root])) {
    const stream = context.lookup(ref);
    if (
      !(stream instanceof PDFRawStream) ||
      readName(stream.dict, "Subtype") !== "Image"
    )
      continue;
    const mask = stream.dict.get(name("SMask"));
    if (mask) masks.add(mask);
    found.push({
      ref,
      stream,
      width: readNumber(stream.dict, "Width", 0),
      height: readNumber(stream.dict, "Height", 0),
      isMask: false,
    });
  }
  for (const picture of found) picture.isMask = masks.has(picture.ref);
  return found.filter(({ width, height }) => width > 0 && height > 0);
};

/** Reads samples of any depth as whole numbers, row by row. */
export const unpackSamples = (
  bytes: Uint8Array,
  width: number,
  height: number,
  parts: number,
  bits: number,
): Uint8Array => {
  const perRow = width * parts;
  if (bits === 8 && bytes.length >= perRow * height)
    return bytes.subarray(0, perRow * height);
  const rowBytes = Math.ceil((perRow * bits) / 8);
  const result = new Uint8Array(perRow * height);
  for (let row = 0; row < height; row += 1)
    for (let index = 0; index < perRow; index += 1) {
      const bit = index * bits;
      const value = bytes[row * rowBytes + (bit >> 3)] ?? 0;
      // Of two-byte samples only the upper byte matters here.
      result[row * perRow + index] =
        bits >= 8
          ? value
          : (value >> (8 - bits - (bit & 7))) & ((1 << bits) - 1);
    }
  return result;
};

/** Turns samples into pixels with the color space and value ranges of the picture. */
export const samplesToPixels = (
  samples: Uint8Array,
  width: number,
  height: number,
  bits: number,
  space: ColorSpace,
  decode: readonly number[],
): Pixels => {
  const { parts, kind, toRgb } = space;
  const most = bits >= 8 ? 255 : (1 << bits) - 1;
  const usual =
    kind === "indexed"
      ? [0, most]
      : kind === "lab"
        ? [0, 100, -128, 127, -128, 127]
        : Array.from({ length: parts * 2 }, (_, index) => index % 2);
  const ranges = decode.length === parts * 2 ? decode : usual;
  /** Gives the value that a sample stands for. */
  const value = (sample: number, part: number) =>
    ranges[part * 2] +
    (sample * (ranges[part * 2 + 1] - ranges[part * 2])) / most;

  if (kind === "gray") {
    const table = Uint8ClampedArray.from(
      { length: 256 },
      (_, sample) => value(sample, 0) * 255,
    );
    const data = new Uint8ClampedArray(width * height);
    for (let index = 0; index < data.length; index += 1)
      data[index] = table[samples[index]];
    return { width, height, channels: 1, data };
  }

  const data = new Uint8ClampedArray(width * height * 4);
  if (
    kind === "rgb" &&
    most === 255 &&
    ranges.every((end, i) => end === i % 2)
  ) {
    for (let from = 0, to = 0; to < data.length; to += 4) {
      data[to] = samples[from++];
      data[to + 1] = samples[from++];
      data[to + 2] = samples[from++];
    }
    return { width, height, channels: 4, data };
  }
  // Pictures repeat their colors, so each one is worked out only once.
  const known = new Map<number, number>();
  const values = new Array<number>(parts);
  for (let index = 0; index < width * height; index += 1) {
    const from = index * parts;
    let key = 0;
    for (let part = 0; part < parts; part += 1)
      key = key * 256 + samples[from + part];
    let color = parts <= 6 ? known.get(key) : undefined;
    if (color === undefined) {
      for (let part = 0; part < parts; part += 1)
        values[part] = value(samples[from + part], part);
      const [red, green, blue] = toRgb(values).map((item) =>
        Math.round(Math.min(1, Math.max(0, item)) * 255),
      );
      color = (red << 16) | (green << 8) | blue;
      if (parts <= 6 && known.size < 500_000) known.set(key, color);
    }
    data[index * 4] = color >> 16;
    data[index * 4 + 1] = (color >> 8) & 255;
    data[index * 4 + 2] = color & 255;
  }
  return { width, height, channels: 4, data };
};

/** Reads a JPEG made for printing, with four inks, which browsers get wrong. */
const readInkJpeg = async (
  jpeg: Uint8Array,
  decode: readonly number[],
  colorTransform: number,
): Promise<Pixels> => {
  const { JpegImage, setVerbosityLevel, VerbosityLevel } =
    await import("pdfjs-dist/image_decoders/pdf.image_decoders.min.mjs");
  // It would warn about a color converter that isn't needed here.
  setVerbosityLevel(VerbosityLevel.ERRORS);
  const image = new JpegImage({
    colorTransform,
    decodeTransform:
      decode.length === 8 && decode[0] > decode[1]
        ? Int32Array.from({ length: 8 }, (_, index) => (index % 2 ? 255 : -256))
        : null,
  });
  image.parse(jpeg);
  const { width, height } = image;
  const data = image.getData({
    width,
    height,
    forceRGBA: true,
    isSourcePDF: true,
  });
  return { width, height, channels: 4, data };
};

/** What reading a picture gives: its pixels, and the color space that their numbers are in. */
export type ReadPicture = {
  pixels: Pixels;
  space: PDFObject;
  /** Whether the file holds it without loss, as with drawings and screenshots. */
  lossless: boolean;
};

/** Reads a picture at a wanted size, or gives undefined when its format isn't supported. */
export const readPicture = async (
  context: PDFContext,
  stream: PDFRawStream,
  width: number,
  height: number,
  codec: Codec,
  resources?: PDFDict,
): Promise<ReadPicture | undefined> => {
  const { dict } = stream;
  const decode = readNumbers(readArray(dict, "Decode") ?? readArray(dict, "D"));
  const { bytes, format, settings } = readStream(stream);
  const named = dict.get(name("ColorSpace")) ?? dict.get(name("CS"));

  if (format === "jpeg") {
    const header = readJpegHeader(bytes);
    if (!header) return undefined;
    const transform = readNumber(settings, "ColorTransform", -1);
    if (header.components === 4) {
      const pixels = await readInkJpeg(bytes, decode, transform);
      return {
        pixels: shrinkPixels(pixels, width, height),
        space: name("DeviceRGB"),
        lossless: false,
      };
    }
    const space = named ? readColorSpace(context, named, resources) : undefined;
    const isPlain =
      (!space || space.kind === (header.components === 1 ? "gray" : "rgb")) &&
      decode.every((value, index) => value === index % 2) &&
      transform !== 0;
    if (!isPlain) return undefined;
    const pixels = await codec.read(bytes, width, height);
    const isGray = header.components === 1;
    return {
      pixels: isGray
        ? {
            ...pixels,
            channels: 1,
            data: takeChannels(pixels, 1),
          }
        : pixels,
      space: space?.object ?? name(isGray ? "DeviceGray" : "DeviceRGB"),
      lossless: false,
    };
  }
  if (format || !named) return undefined;

  const space = readColorSpace(context, named, resources);
  const bits = readNumber(dict, "BitsPerComponent", readNumber(dict, "BPC", 8));
  const full = [
    readNumber(dict, "Width", readNumber(dict, "W", 0)),
    readNumber(dict, "Height", readNumber(dict, "H", 0)),
  ] as const;
  const step = bits === 16 ? 2 : 1;
  const samples = unpackSamples(
    bytes,
    full[0] * step,
    full[1],
    space.parts,
    bits === 16 ? 8 : bits,
  );
  const pixels = samplesToPixels(
    step === 2 ? upperBytes(samples) : samples,
    ...full,
    bits,
    space,
    decode,
  );
  return {
    pixels: shrinkPixels(pixels, width, height),
    space:
      space.kind === "gray" || space.kind === "rgb"
        ? space.object
        : space.base?.kind === "gray" || space.base?.kind === "rgb"
          ? space.base.object
          : name("DeviceRGB"),
    lossless: true,
  };
};

/** Keeps the first byte of every pair. */
const upperBytes = (bytes: Uint8Array): Uint8Array =>
  bytes.filter((_, index) => index % 2 === 0);

/** A picture written anew, ready to take the place of the old one. */
export type NewPicture = {
  bytes: Uint8Array;
  width: number;
  height: number;
  space: PDFObject;
  filter: "DCTDecode" | "FlateDecode";
  settings?: PDFDict;
};

/** Writes pixels as a JPEG, with a single channel when they are gray. */
export const writeJpeg = (
  pixels: Pixels,
  quality: number,
  codec: Codec,
): Promise<Uint8Array> =>
  pixels.channels === 1
    ? Promise.resolve(
        encodeGrayJpeg(pixels.data, pixels.width, pixels.height, quality),
      )
    : codec.write(pixels, quality);

/** Writes pixels without loss. */
export const packPicture = (
  context: PDFContext,
  pixels: Pixels,
  space: PDFObject,
): NewPicture => {
  const { width, height, channels, data } = pixels;
  const colors = channels === 1 ? 1 : 3;
  const { buffer } = channels === 1 ? data : takeChannels(pixels, 3);
  const samples = new Uint8Array(buffer);
  return {
    ...packSamples(context, samples, width, colors),
    width,
    height,
    space,
    filter: "FlateDecode",
  };
};

/** Puts a new picture in the place of an old one. Everything that showed the old one shows the new one. */
export const replacePicture = (
  context: PDFContext,
  { ref, stream }: Pick<Picture, "ref" | "stream">,
  picture: NewPicture,
): void => {
  const dict = stream.dict.clone(context);
  for (const key of ["Decode", "DecodeParms", "Intent", "Metadata", "Length"])
    dict.delete(name(key));
  dict.set(name("Width"), PDFNumber.of(picture.width));
  dict.set(name("Height"), PDFNumber.of(picture.height));
  dict.set(name("BitsPerComponent"), PDFNumber.of(8));
  dict.set(name("ColorSpace"), picture.space);
  dict.set(name("Filter"), PDFName.of(picture.filter));
  if (picture.settings) dict.set(name("DecodeParms"), picture.settings);
  context.assign(ref, PDFRawStream.of(dict, picture.bytes));
};

/** Whether a picture marks one of its colors as see-through, which only works with exact colors. */
export const hasColorKey = ({ dict }: PDFRawStream): boolean =>
  dict.lookup(name("Mask")) instanceof PDFArray;
