import type { Bytes } from "@/tools/developer/_kit/bytes";
import { setDpi } from "@/tools/pdf/_kit/picture-dpi";
import {
  latin1,
  readFormat,
  splitImage,
  type Part,
} from "@/tools/security/_kit/image-parts";

/** Looks at bytes as numbers. */
const viewOf = (bytes: Uint8Array) =>
  new DataView(bytes.buffer, bytes.byteOffset, bytes.length);

/** Rounds a density the way programs show it. */
const tidy = (dpi: number): number => Math.round(dpi * 10) / 10;

type Spot = { read: () => number | undefined; write: (dpi: number) => void };

/** Finds the density in the header that most JPG files start with. */
const jfifSpot = (bytes: Uint8Array): Spot | undefined => {
  if (bytes[2] !== 0xff || bytes[3] !== 0xe0) return undefined;
  if (latin1(bytes.subarray(6, 10)) !== "JFIF") return undefined;
  const view = viewOf(bytes);
  return {
    read: () => {
      const [unit, across] = [bytes[13], view.getUint16(14)];
      if (!unit || across < 2) return undefined;
      return tidy(unit === 2 ? across * 2.54 : across);
    },
    write: (dpi) => {
      bytes[13] = 1;
      view.setUint16(14, dpi);
      view.setUint16(16, dpi);
    },
  };
};

/** Finds the density in the notes of a camera. */
const exifSpot = (tiff: Uint8Array): Spot | undefined => {
  if (tiff.length < 14) return undefined;
  const view = viewOf(tiff);
  const little = latin1(tiff.subarray(0, 2)) === "II";
  const first = view.getUint32(4, little);
  if (first + 2 > tiff.length) return undefined;
  /** Finds the start of the value of a tag. */
  const find = (tag: number): number | undefined => {
    for (let i = 0; i < view.getUint16(first, little); i += 1) {
      const at = first + 2 + i * 12;
      if (at + 12 > tiff.length) return undefined;
      if (view.getUint16(at, little) === tag) return at + 8;
    }
    return undefined;
  };
  const places = [0x011a, 0x011b].flatMap((tag) => {
    const at = find(tag);
    const place = at === undefined ? undefined : view.getUint32(at, little);
    return place !== undefined && place + 8 <= tiff.length ? [place] : [];
  });
  if (!places.length) return undefined;
  const unitAt = find(0x0128);
  return {
    read: () => {
      const below = view.getUint32(places[0] + 4, little);
      const value = view.getUint32(places[0], little) / (below || 1);
      const unit = unitAt === undefined ? 2 : view.getUint16(unitAt, little);
      if (unit === 1 || value < 2) return undefined;
      return tidy(unit === 3 ? value * 2.54 : value);
    },
    write: (dpi) => {
      for (const place of places) {
        view.setUint32(place, dpi, little);
        view.setUint32(place + 4, 1, little);
      }
      if (unitAt !== undefined) view.setUint16(unitAt, 2, little);
    },
  };
};

/** Finds the density in the notes of Photoshop, which it trusts more than the header. */
const photoshopSpot = (segment: Uint8Array): Spot | undefined => {
  const at = latin1(segment).indexOf("8BIM\x03\xed");
  // An empty name of two bytes and the length come before the numbers.
  if (at < 0 || at + 28 > segment.length) return undefined;
  const view = viewOf(segment);
  const body = at + 12;
  return {
    read: () => tidy(view.getUint32(body) / 65536) || undefined,
    write: (dpi) => {
      for (const place of [body, body + 8]) {
        view.setUint32(place, dpi * 65536);
        view.setUint16(place + 4, 1);
      }
    },
  };
};

/** Lists every place in a JPG that states a density. */
const jpegSpots = (bytes: Uint8Array): Spot[] => {
  const parts = splitImage(bytes).parts;
  /** Gives all bytes of a part. */
  const whole = ({ start, end }: Part) => bytes.subarray(start, end);
  return [
    jfifSpot(bytes),
    ...parts
      .filter(({ kind }) => kind === "exif")
      .map(({ body }) => exifSpot(body)),
    ...parts
      .filter(({ start }) => bytes[start] === 0xff && bytes[start + 1] === 0xed)
      .map((part) => photoshopSpot(whole(part))),
  ].filter((spot) => spot !== undefined);
};

/** Tells whether the density of a file can be changed. */
export const isSupported = (bytes: Uint8Array): boolean =>
  ["JPEG", "PNG"].includes(readFormat(bytes) ?? "");

/** Reads the dots per inch that a JPG or PNG states, if it does. */
export const readDpi = (bytes: Uint8Array): number | undefined => {
  if (readFormat(bytes) === "PNG") {
    const note = splitImage(bytes).parts.find(({ name }) => name === "pHYs");
    if (!note || note.body[8] !== 1) return undefined;
    return tidy(viewOf(note.body).getUint32(0) * 0.0254);
  }
  for (const spot of jpegSpots(bytes)) {
    const dpi = spot.read();
    if (dpi) return dpi;
  }
  return undefined;
};

/** An empty JFIF header, for JPG files that have no place for the density yet. */
const JFIF = [
  0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 1, 0, 1, 0, 1, 0, 0,
];

/** Writes new dots per inch into a copy of a JPG or PNG. The picture data stays byte for byte the same. */
export const writeDpi = (source: Uint8Array, dpi: number): Bytes => {
  if (readFormat(source) === "PNG") {
    const parts = splitImage(source).parts.filter(
      ({ name }) => name !== "pHYs",
    );
    const bytes = new Uint8Array(
      parts.reduce((sum, { start, end }) => sum + end - start, 0),
    );
    let at = 0;
    for (const { start, end } of parts) {
      bytes.set(source.subarray(start, end), at);
      at += end - start;
    }
    return setDpi(bytes, dpi);
  }
  const copy = new Uint8Array(source);
  const spots = jpegSpots(copy);
  if (spots.length) {
    spots.forEach((spot) => spot.write(dpi));
    return copy;
  }
  const bytes = new Uint8Array(source.length + JFIF.length);
  bytes.set(source.subarray(0, 2));
  bytes.set(JFIF, 2);
  bytes.set(source.subarray(2), 2 + JFIF.length);
  return setDpi(bytes, dpi);
};

/** Writes the size of a print at some dots per inch. */
export const printSize = (
  { width, height }: { width: number; height: number },
  dpi: number,
): string =>
  [width, height].map((side) => ((side / dpi) * 2.54).toFixed(1)).join(" × ") +
  " cm";
