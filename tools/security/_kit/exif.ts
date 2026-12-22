import { latin1 } from "./image-parts";

export type Field = { group: string; label: string; value: string };

export type Exif = {
  fields: Field[];
  /** Texts and numbers by tag name, for finding what matters. */
  values: Record<string, string>;
  location?: { latitude: number; longitude: number };
  /** A small JPEG kept from when the picture was taken. */
  preview?: Uint8Array;
};

type Value = string | number[];
type Format = (value: number[]) => string;

/** Shortens a number to a few useful decimals. */
const short = (value: number): string => String(Number(value.toFixed(2)));

/** Writes an exposure time the way cameras do. */
const exposure: Format = ([time]) =>
  time > 0 && time < 0.4 ? `1/${Math.round(1 / time)} s` : `${short(time)} s`;

const ORIENTATIONS = [
  "",
  "Upright",
  "Mirrored",
  "Turned 180°",
  "Mirrored, turned 180°",
  "Mirrored, turned 90°",
  "Turned 90° clockwise",
  "Mirrored, turned 270°",
  "Turned 90° anticlockwise",
];

const IMAGE_TAGS: Readonly<Record<number, [string, Format?]>> = {
  0x010e: ["Description"],
  0x010f: ["Make"],
  0x0110: ["Model"],
  0x0112: ["Orientation", ([value]) => ORIENTATIONS[value] ?? String(value)],
  0x0131: ["Software"],
  0x0132: ["Changed"],
  0x013b: ["Artist"],
  0x013c: ["Computer"],
  0x8298: ["Copyright"],
  0x9c9b: ["Windows title", (bytes) => utf16(bytes)],
  0x9c9c: ["Windows comment", (bytes) => utf16(bytes)],
  0x9c9d: ["Windows author", (bytes) => utf16(bytes)],
  0x9c9e: ["Windows keywords", (bytes) => utf16(bytes)],
  0x829a: ["Exposure time", exposure],
  0x829d: ["Aperture", ([value]) => `f/${short(value)}`],
  0x8827: ["ISO", ([value]) => String(value)],
  0x9003: ["Taken"],
  0x9004: ["Digitised"],
  0x9010: ["Time zone of change"],
  0x9011: ["Time zone"],
  0x9012: ["Time zone of digitising"],
  0x9209: ["Flash", ([value]) => (value & 1 ? "Fired" : "Didn't fire")],
  0x920a: ["Focal length", ([value]) => `${short(value)} mm`],
  0x9286: ["Comment", (bytes) => comment(bytes)],
  0x9291: ["Fraction of second taken"],
  0xa002: ["Width", ([value]) => `${value} px`],
  0xa003: ["Height", ([value]) => `${value} px`],
  0xa405: ["Focal length on 35 mm film", ([value]) => `${value} mm`],
  0xa420: ["Unique image number"],
  0xa430: ["Camera owner"],
  0xa431: ["Camera serial number"],
  0xa433: ["Lens make"],
  0xa434: ["Lens"],
  0xa435: ["Lens serial number"],
};

/** Decodes the UTF-16 text that Windows writes. */
const utf16 = (bytes: number[]): string =>
  new TextDecoder("utf-16le")
    .decode(Uint8Array.from(bytes))
    .replace(/\0+$/, "");

/** Decodes a comment, whose first 8 bytes name its encoding. */
const comment = (bytes: number[]): string => {
  const text = Uint8Array.from(bytes.slice(8));
  const wide = latin1(Uint8Array.from(bytes.slice(0, 7))) === "UNICODE";
  return new TextDecoder(wide ? "utf-16le" : "utf-8")
    .decode(text)
    .replaceAll("\0", "")
    .trim();
};

/** Bytes per value for each EXIF type, by its number. */
const TYPE_SIZES = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8];
/** Longest value read, so a damaged file can't fill the memory. */
const MOST_BYTES = 65_536;

type Directory = Map<number, Value>;

/** Reads one directory of tags and says where the next one is. */
const readDirectory = (
  tiff: Uint8Array,
  start: number,
  little: boolean,
): { tags: Directory; next: number } => {
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
  const tags: Directory = new Map();
  if (start < 8 || start + 2 > tiff.length) return { tags, next: 0 };
  const count = view.getUint16(start, little);
  for (let i = 0; i < count; i++) {
    const at = start + 2 + i * 12;
    if (at + 12 > tiff.length) return { tags, next: 0 };
    const type = view.getUint16(at + 2, little);
    const size = TYPE_SIZES[type] ?? 0;
    const amount = view.getUint32(at + 4, little);
    const length = size * amount;
    const from = length <= 4 ? at + 8 : view.getUint32(at + 8, little);
    // One damaged tag shouldn't hide the others.
    if (!length || length > MOST_BYTES || from + length > tiff.length) continue;
    const data = tiff.subarray(from, from + length);
    if (type === 2) {
      const end = data.indexOf(0);
      tags.set(
        view.getUint16(at, little),
        new TextDecoder().decode(end < 0 ? data : data.subarray(0, end)).trim(),
      );
      continue;
    }
    tags.set(
      view.getUint16(at, little),
      Array.from({ length: amount }, (_, index) => {
        const place = from + index * size;
        switch (type) {
          case 3:
            return view.getUint16(place, little);
          case 4:
            return view.getUint32(place, little);
          case 5:
            return (
              view.getUint32(place, little) / view.getUint32(place + 4, little)
            );
          case 8:
            return view.getInt16(place, little);
          case 9:
            return view.getInt32(place, little);
          case 10:
            return (
              view.getInt32(place, little) / view.getInt32(place + 4, little)
            );
          case 11:
            return view.getFloat32(place, little);
          case 12:
            return view.getFloat64(place, little);
          default:
            return tiff[place];
        }
      }),
    );
  }
  const after = start + 2 + count * 12;
  return {
    tags,
    next: after + 4 <= tiff.length ? view.getUint32(after, little) : 0,
  };
};

/** Turns degrees, minutes and seconds into degrees with decimals. */
const toDegrees = (
  value: Value | undefined,
  direction: Value | undefined,
): number | undefined => {
  if (!Array.isArray(value)) return undefined;
  const [degrees, minutes = 0, seconds = 0] = value.map((part) =>
    Number.isFinite(part) ? part : 0,
  );
  const total = degrees + minutes / 60 + seconds / 3600;
  return /^[SW]/i.test(String(direction)) ? -total : total;
};

/** Lists what the GPS directory says and works out the position. */
const readGps = (tags: Directory): Pick<Exif, "fields" | "location"> => {
  const group = "Location";
  const fields: Field[] = [];
  const latitude = toDegrees(tags.get(2), tags.get(1));
  const longitude = toDegrees(tags.get(4), tags.get(3));
  // Phones without a fix write zeros, a spot in the ocean off Africa.
  const found =
    latitude !== undefined &&
    longitude !== undefined &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180 &&
    (latitude !== 0 || longitude !== 0);
  if (found)
    fields.push({
      group,
      label: "Position",
      value: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
    });
  /** Adds a measured value. */
  const add = (
    label: string,
    tag: number,
    write: (value: number) => string,
  ) => {
    const value = tags.get(tag);
    if (Array.isArray(value) && Number.isFinite(value[0]))
      fields.push({ group, label, value: write(value[0]) });
  };
  const below = tags.get(5);
  add(
    "Height above sea level",
    6,
    (metres) =>
      `${short(Array.isArray(below) && below[0] === 1 ? -metres : metres)} m`,
  );
  add("Speed", 13, (speed) => {
    const unit = { M: "mph", N: "knots" }[String(tags.get(12))] ?? "km/h";
    return `${short(speed)} ${unit}`;
  });
  add("Direction the camera faced", 17, (angle) => `${short(angle)}°`);
  add("Accuracy", 31, (metres) => `${short(metres)} m`);
  const day = tags.get(29);
  const time = tags.get(7);
  if (typeof day === "string" && day)
    fields.push({
      group,
      label: "Time by satellite (UTC)",
      value: `${day.replaceAll(":", "-")} ${
        Array.isArray(time)
          ? time
              .map((part) => String(Math.floor(part)).padStart(2, "0"))
              .join(":")
          : ""
      }`.trim(),
    });
  return { fields, location: found ? { latitude, longitude } : undefined };
};

const DATE = /^(\d{4}):(\d\d):(\d\d) (\d\d:\d\d(?::\d\d)?)/;

/** Reads EXIF data, skipping whatever is damaged. */
export const readExif = (tiff: Uint8Array): Exif => {
  const order = latin1(tiff.subarray(0, 2));
  const exif: Exif = { fields: [], values: {} };
  if ((order !== "II" && order !== "MM") || tiff.length < 14) return exif;
  const little = order === "II";
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
  const main = readDirectory(tiff, view.getUint32(4, little), little);
  /** Reads a directory that a tag of the main one points to. */
  const open = (tag: number): Directory => {
    const place = main.tags.get(tag);
    return Array.isArray(place)
      ? readDirectory(tiff, place[0], little).tags
      : new Map();
  };
  for (const [tag, value] of [...main.tags, ...open(0x8769)]) {
    const [label, format] = IMAGE_TAGS[tag] ?? [];
    if (!label) {
      if (tag === 0x927c)
        exif.fields.push({
          group: "Camera",
          label: "Maker's private notes",
          value: `${value.length} bytes that only the maker can read fully`,
        });
      continue;
    }
    const text = (
      typeof value === "string" ? value : (format?.(value) ?? value.join(", "))
    ).replace(DATE, "$1-$2-$3 $4");
    if (!text.trim() || /NaN|Infinity/.test(text)) continue;
    exif.values[label] = text;
    exif.fields.push({ group: "Camera", label, value: text });
  }
  const gps = readGps(open(0x8825));
  exif.fields.push(...gps.fields);
  exif.location = gps.location;

  const second = readDirectory(tiff, main.next, little).tags;
  const [start, length] = [second.get(0x0201), second.get(0x0202)];
  if (Array.isArray(start) && Array.isArray(length)) {
    const preview = tiff.subarray(start[0], start[0] + length[0]);
    if (preview[0] === 0xff && preview[1] === 0xd8) exif.preview = preview;
  }
  return exif;
};
