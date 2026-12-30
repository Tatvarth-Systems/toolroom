import { numberLocale } from "@/lib/money";

import { readExif, type Exif, type Field } from "./exif";
import {
  latin1,
  splitImage,
  type ImageFormat,
  type Part,
  type PartKind,
} from "./image-parts";

export type FindingKind =
  | "location"
  | "time"
  | "device"
  | "people"
  | "text"
  | "ai"
  | "software"
  | "preview"
  | "extra"
  | "credentials";

export type Finding = { kind: FindingKind; title: string; detail: string };

export type ImageReport = {
  format: ImageFormat;
  findings: Finding[];
  fields: Field[];
  location?: Exif["location"];
  preview?: Uint8Array;
};

/** What each kind of hidden data is called on the page. */
export const PART_NAMES: Partial<Record<PartKind, string>> = {
  exif: "Camera details, date and location (EXIF)",
  xmp: "Editing and author details (XMP)",
  iptc: "Captions and credits (IPTC)",
  credentials: "Content Credentials (C2PA)",
  text: "Text notes",
  extra: "Data after the picture, such as a short video",
  other: "Data of other apps",
};

/** Decodes the few entities that XML needs. */
const decodeXml = (text: string): string =>
  text
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&amp;", "&");

const XMP_FIELDS: readonly [string, string][] = [
  ["dc:creator", "Author"],
  ["dc:rights", "Rights"],
  ["dc:title", "Title"],
  ["dc:description", "Caption"],
  ["dc:subject", "Keywords"],
  ["xmp:CreatorTool", "Made with"],
  ["xmp:CreateDate", "Created"],
  ["xmp:ModifyDate", "Edited"],
  ["photoshop:DateCreated", "Date"],
  ["photoshop:Credit", "Credit"],
  ["photoshop:City", "City"],
  ["photoshop:State", "State"],
  ["photoshop:Country", "Country"],
  ["Iptc4xmpCore:Location", "Place"],
  ["tiff:Make", "Make"],
  ["tiff:Model", "Model"],
  ["aux:SerialNumber", "Camera serial number"],
  ["aux:OwnerName", "Camera owner"],
  ["aux:Lens", "Lens"],
  ["exif:GPSLatitude", "Latitude"],
  ["exif:GPSLongitude", "Longitude"],
  ["mwg-rs:Name", "People marked in the picture"],
  ["MPReg:PersonDisplayName", "People marked in the picture"],
  ["Iptc4xmpExt:PersonInImage", "People in the picture"],
  ["Iptc4xmpExt:DigitalSourceType", "Source type"],
  ["xmpMM:DocumentID", "Document ID"],
];

/** Longest XMP and text looked at. */
const MOST_TEXT = 1_000_000;

/** Reads the useful fields of XMP, written either as attributes or as elements. */
export const readXmp = (xml: string): Field[] => {
  const text = xml.slice(0, MOST_TEXT);
  const found = new Map<string, Set<string>>();
  for (const [name, label] of XMP_FIELDS) {
    const values = found.get(label) ?? new Set<string>();
    const pattern = new RegExp(
      `\\s${name}="([^"]*)"|\\s${name}='([^']*)'|<${name}(?:\\s[^>]*)?>([^]{0,20000}?)</${name}>`,
      "g",
    );
    for (const [, double, single, inside] of text.matchAll(pattern)) {
      const items = inside?.includes("<rdf:li")
        ? Array.from(
            inside.matchAll(/<rdf:li[^>]*>([^<]*)</g),
            (match) => match[1],
          )
        : [double ?? single ?? inside?.replace(/<[^>]*>/g, " ") ?? ""];
      for (const item of items) {
        const value = decodeXml(item).trim();
        if (value) values.add(value);
      }
    }
    if (values.size) found.set(label, values);
  }
  return Array.from(found, ([label, values]) => ({
    group: "Editing and author",
    label,
    value: [...values].join(", "),
  }));
};

const IPTC_FIELDS: Readonly<Record<number, string>> = {
  5: "Title",
  25: "Keywords",
  55: "Date",
  80: "Author",
  90: "City",
  92: "Place",
  95: "State",
  101: "Country",
  110: "Credit",
  116: "Rights",
  120: "Caption",
};

/** Reads the caption records that press software stores in JPEG files. */
export const readIptc = (body: Uint8Array): Field[] => {
  const values = new Map<string, string[]>();
  // Photoshop keeps several blocks; the captions have number 0x0404.
  const start = latin1(body).indexOf("8BIM\x04\x04");
  if (start < 0) return [];
  let at = body.indexOf(0x1c, start + 6);
  while (at >= 0 && at + 5 <= body.length && body[at] === 0x1c) {
    const length = (body[at + 3] << 8) | body[at + 4];
    const label = body[at + 1] === 2 ? IPTC_FIELDS[body[at + 2]] : undefined;
    const value = new TextDecoder()
      .decode(body.subarray(at + 5, at + 5 + length))
      .trim();
    if (label && value)
      values.set(label, [...(values.get(label) ?? []), value]);
    at += 5 + length;
  }
  return Array.from(values, ([label, items]) => ({
    group: "Caption and credit",
    label,
    value: items.join(", "),
  }));
};

/** Unpacks compressed PNG text, giving nothing when it is damaged or far too long. */
const inflate = async (data: Uint8Array): Promise<Uint8Array | undefined> => {
  try {
    const reader = new Blob([new Uint8Array(data)])
      .stream()
      .pipeThrough(new DecompressionStream("deflate"))
      .getReader();
    const pieces: Uint8Array<ArrayBuffer>[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MOST_TEXT) {
        await reader.cancel();
        break;
      }
      pieces.push(new Uint8Array(value));
    }
    return new Uint8Array(await new Blob(pieces).arrayBuffer());
  } catch {
    return undefined;
  }
};

/** Reads a note stored in a PNG chunk or a JPEG comment. */
const readNote = async ({ name, body }: Part): Promise<Field | undefined> => {
  const group = "Text notes";
  if (name === "tIME") {
    const [a, b, ...rest] = body;
    const [month, day, hour, minute] = rest.map((n) =>
      String(n).padStart(2, "0"),
    );
    return {
      group,
      label: "Last changed (UTC)",
      value: `${a * 256 + b}-${month}-${day} ${hour}:${minute}`,
    };
  }
  if (!name)
    return {
      group,
      label: "Comment",
      value: new TextDecoder().decode(body).replaceAll("\0", "").trim(),
    };
  const end = body.indexOf(0);
  if (end < 0) return undefined;
  const label = latin1(body.subarray(0, end));
  let data = body.subarray(end + 1);
  let packed = false;
  if (name === "zTXt") {
    data = data.subarray(1);
    packed = true;
  } else if (name === "iTXt") {
    packed = data[0] === 1;
    // Skips the two flags, the language and the translated label.
    const language = data.indexOf(0, 2);
    data = data.subarray(data.indexOf(0, language + 1) + 1);
  }
  const text = packed ? await inflate(data) : data;
  return (
    text && {
      group,
      label,
      value:
        name === "iTXt" ? new TextDecoder().decode(text) : latin1(text).trim(),
    }
  );
};

const AI_NAMES =
  /stable diffusion|midjourney|dall[-·. ]?e\b|comfyui|novelai|invokeai|adobe firefly|leonardo\.ai/i;
/** Labels under which AI programs keep their prompt in PNG files. */
const AI_NOTES = new Set([
  "parameters",
  "prompt",
  "workflow",
  "invokeai_metadata",
  "sd-metadata",
  "Dream",
]);

/** Looks for a statement that AI made or changed the picture. */
const findAi = (parts: readonly Part[], fields: readonly Field[]) => {
  const declared = parts
    .filter(({ kind }) => kind === "xmp" || kind === "credentials")
    .map(({ body }) => latin1(body.subarray(0, 5_000_000)))
    .join("\n");
  if (/digitalsourcetype\/trainedAlgorithmicMedia/i.test(declared))
    return "The file says that the picture was made with AI.";
  if (/digitalsourcetype\/compositeWithTrainedAlgorithmicMedia/i.test(declared))
    return "The file says that parts of the picture were made with AI.";
  const note = fields.find(
    ({ group, label }) => group === "Text notes" && AI_NOTES.has(label),
  );
  if (note)
    return "It holds the settings of an AI image generator, usually with the prompt.";
  const named = fields
    .map(({ value }) => AI_NAMES.exec(value)?.[0])
    .find(Boolean);
  return named && `It names the AI program ${named}.`;
};

/** Lists everything stored beside the picture, and sums up what it gives away. */
export const readReport = async (bytes: Uint8Array): Promise<ImageReport> => {
  const { format, parts } = splitImage(bytes);
  const fields: Field[] = [];
  let exif: Exif | undefined;
  for (const part of parts) {
    if (part.kind === "exif" && !exif) {
      exif = readExif(part.body);
      fields.push(...exif.fields);
    }
    if (part.kind === "xmp")
      fields.push(...readXmp(new TextDecoder().decode(part.body)));
    if (part.kind === "iptc") fields.push(...readIptc(part.body));
    if (part.kind === "text") {
      const note = await readNote(part);
      if (note?.value) fields.push(note);
    }
  }

  /** Collects the different values of some fields. */
  const collect = (...labels: string[]): string =>
    [
      ...new Set(
        fields
          .filter(({ label }) => labels.includes(label))
          .map(({ value }) => value),
      ),
    ].join(", ");
  const findings: Finding[] = [];
  /** Adds a finding when there is something to say. */
  const add = (
    kind: FindingKind,
    title: string,
    detail: string | undefined,
  ) => {
    if (detail) findings.push({ kind, title, detail });
  };

  const { values = {}, location, preview } = exif ?? {};
  const named = collect("Place", "City", "State", "Country");
  add(
    "location",
    "Where it was taken",
    [
      location &&
        `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`,
      !location && collect("Latitude", "Longitude"),
      named,
    ]
      .filter(Boolean)
      .join(" · "),
  );
  add(
    "people",
    "Names",
    collect(
      "Artist",
      "Author",
      "Camera owner",
      "Windows author",
      "People marked in the picture",
      "People in the picture",
      "Copyright",
      "Rights",
      "Credit",
    ),
  );
  add(
    "time",
    "When it was taken",
    values.Taken
      ? [values.Taken, values["Time zone"]].filter(Boolean).join(" UTC")
      : collect("Created", "Date"),
  );
  const make = values.Make ?? collect("Make");
  const model = values.Model ?? collect("Model");
  const serial = collect("Camera serial number", "Lens serial number");
  add(
    "device",
    "Which device took it",
    [
      // Many makers repeat their name in the model.
      model.toLowerCase().startsWith(make.toLowerCase().split(" ")[0])
        ? model
        : `${make} ${model}`.trim(),
      serial && `serial number ${serial}`,
    ]
      .filter(Boolean)
      .join(", "),
  );
  add("ai", "AI", findAi(parts, fields));
  add(
    "text",
    "Captions and comments",
    collect(
      "Title",
      "Caption",
      "Description",
      "Keywords",
      "Comment",
      "Windows title",
      "Windows comment",
      "Windows keywords",
    ).slice(0, 300),
  );
  add(
    "software",
    "Software used",
    collect("Software", "Made with", "Computer"),
  );
  add(
    "preview",
    "A small preview",
    preview &&
      "It was stored when the photo was taken. If the picture was cropped or edited later, the preview may still show the original.",
  );
  const extra = parts.find(({ kind }) => kind === "extra");
  add(
    "extra",
    "More data after the picture",
    extra &&
      (extra.name === "mpvd" || latin1(extra.body).includes("ftyp")
        ? `A short video of ${(extra.body.length / 1e6).toFixed(1)} MB, perhaps with sound, as motion photos have.`
        : `${extra.body.length.toLocaleString(numberLocale())} bytes that image viewers don't show.`),
  );
  add(
    "credentials",
    "Content Credentials",
    parts.some(({ kind }) => kind === "credentials")
      ? "A signed record (C2PA) of how the picture was made or edited. This page doesn't check the signature."
      : undefined,
  );
  return { format, findings, fields, location, preview };
};
