/** A direction in which a variable font can be adjusted. */
export type Axis = {
  tag: string;
  name: string;
  min: number;
  start: number;
  max: number;
};

export type FontInfo = {
  family: string;
  style: string;
  glyphs: number;
  axes: Axis[];
  /** Tells whether the font has its own shape for a character. */
  has: (codePoint: number) => boolean;
};

const AXIS_NAMES: Readonly<Record<string, string>> = {
  wght: "Weight",
  wdth: "Width",
  opsz: "Optical size",
  slnt: "Slant",
  ital: "Italic",
};

type Tables = Map<string, DataView>;

/** Reads four letters. */
const tagAt = (view: DataView, at: number): string =>
  String.fromCharCode(...[0, 1, 2, 3].map((i) => view.getUint8(at + i)));

/** Tells whether a file is a collection (.ttc), which holds several fonts. */
export const isCollection = (file: ArrayBuffer): boolean =>
  file.byteLength >= 4 && tagAt(new DataView(file), 0) === "ttcf";

/** Unpacks one compressed table of a WOFF file. */
const inflate = async (packed: Uint8Array<ArrayBuffer>): Promise<DataView> => {
  const stream = new Blob([packed])
    .stream()
    .pipeThrough(new DecompressionStream("deflate"));
  return new DataView(await new Response(stream).arrayBuffer());
};

/** The tables that hold what the page shows. */
const NEEDED = new Set(["name", "maxp", "cmap", "fvar"]);

/** Splits a TTF, OTF or WOFF file into its tables. */
const readTables = async (file: ArrayBuffer): Promise<Tables> => {
  const view = new DataView(file);
  const tables: Tables = new Map();
  const isWoff = tagAt(view, 0) === "wOFF";
  const count = view.getUint16(isWoff ? 12 : 4);
  for (let i = 0; i < count; i += 1) {
    const at = isWoff ? 44 + i * 20 : 12 + i * 16;
    const tag = tagAt(view, at);
    if (!NEEDED.has(tag)) continue;
    if (!isWoff) {
      tables.set(
        tag,
        new DataView(file, view.getUint32(at + 8), view.getUint32(at + 12)),
      );
      continue;
    }
    const [offset, packed, full] = [4, 8, 12].map((o) =>
      view.getUint32(at + o),
    );
    tables.set(
      tag,
      packed < full
        ? await inflate(new Uint8Array(file, offset, packed))
        : new DataView(file, offset, full),
    );
  }
  return tables;
};

/** Returns a lookup for the names stored in the font, preferring English ones. */
const readNames = (table: DataView | undefined): Map<number, string> => {
  const names = new Map<number, { text: string; rank: number }>();
  if (!table) return new Map();
  const texts = table.getUint16(4);
  for (let i = 0; i < table.getUint16(2); i += 1) {
    const at = 6 + i * 12;
    const [platform, , language, id, length, offset] = [0, 2, 4, 6, 8, 10].map(
      (o) => table.getUint16(at + o),
    );
    // Old Macintosh names use one byte per letter, all others two.
    const wide = platform !== 1;
    const rank = platform === 3 && language === 0x409 ? 3 : wide ? 2 : 1;
    if (rank <= (names.get(id)?.rank ?? 0)) continue;
    const bytes = new Uint8Array(
      table.buffer,
      table.byteOffset + texts + offset,
      length,
    );
    const text = new TextDecoder(wide ? "utf-16be" : "macintosh").decode(bytes);
    names.set(id, { text, rank });
  }
  return new Map([...names].map(([id, { text }]) => [id, text]));
};

/** Returns a check for characters from the table that links them to shapes. */
const readCoverage = (table: DataView | undefined): FontInfo["has"] => {
  if (!table) return () => false;
  const subtables = Array.from({ length: table.getUint16(2) }, (_, i) =>
    table.getUint32(4 + i * 8 + 4),
  );
  const full = subtables.find((at) => table.getUint16(at) === 12);
  if (full !== undefined) {
    const groups = Array.from({ length: table.getUint32(full + 12) }, (_, i) =>
      [0, 4, 8].map((o) => table.getUint32(full + 16 + i * 12 + o)),
    );
    return (code) =>
      groups.some(
        ([first, last, glyph]) =>
          code >= first && code <= last && glyph + code - first > 0,
      );
  }
  const basic = subtables.find((at) => table.getUint16(at) === 4);
  if (basic === undefined) return () => false;
  const size = table.getUint16(basic + 6);
  const ends = basic + 14;
  const starts = ends + size + 2;
  return (code) => {
    if (code > 0xffff) return false;
    for (let i = 0; i < size; i += 2) {
      if (code > table.getUint16(ends + i)) continue;
      const first = table.getUint16(starts + i);
      if (code < first) return false;
      const delta = table.getUint16(starts + size + i);
      const rangeAt = starts + 2 * size + i;
      const range = table.getUint16(rangeAt);
      if (!range) return ((code + delta) & 0xffff) !== 0;
      const at = rangeAt + range + (code - first) * 2;
      return at + 1 < table.byteLength && table.getUint16(at) !== 0;
    }
    return false;
  };
};

/** Lists the adjustable directions of a variable font. */
const readAxes = (
  table: DataView | undefined,
  names: ReadonlyMap<number, string>,
): Axis[] => {
  if (!table) return [];
  const [first, , count, size] = [4, 6, 8, 10].map((o) => table.getUint16(o));
  return Array.from({ length: count }, (_, i) => {
    const at = first + i * size;
    const tag = tagAt(table, at);
    const [min, start, max] = [4, 8, 12].map(
      (o) => table.getInt32(at + o) / 65_536,
    );
    const name = AXIS_NAMES[tag] ?? names.get(table.getUint16(at + 18)) ?? tag;
    return { tag, name, min, start, max };
  }).filter(({ min, max }) => max > min);
};

/** Reads what a font file says about itself; undefined for WOFF2, which browsers can show but not unpack for a page. */
export const readFont = async (
  file: ArrayBuffer,
): Promise<FontInfo | undefined> => {
  try {
    if (tagAt(new DataView(file), 0) === "wOF2") return undefined;
    const tables = await readTables(file);
    const names = readNames(tables.get("name"));
    return {
      family: names.get(16) ?? names.get(1) ?? "",
      style: names.get(17) ?? names.get(2) ?? "",
      glyphs: tables.get("maxp")?.getUint16(4) ?? 0,
      axes: readAxes(tables.get("fvar"), names),
      has: readCoverage(tables.get("cmap")),
    };
  } catch {
    // The browser decides whether a font can be shown. Details are a bonus.
    return undefined;
  }
};

/** Lists the characters of a text that a font lacks, each once. */
export const missingIn = (text: string, has: FontInfo["has"]): string[] =>
  [...new Set(text)].filter(
    (letter) => !/\s/.test(letter) && !has(letter.codePointAt(0)!),
  );

/** Turns a file name into a readable font name, e.g. "Inter-SemiBold.woff2" into "Inter SemiBold". */
export const nameFromFile = (file: string): string =>
  file
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .trim() || "Font";

const FORMATS: Readonly<Record<string, string>> = {
  ttf: "truetype",
  otf: "opentype",
  woff: "woff",
  woff2: "woff2",
};

export type FaceSource = {
  family: string;
  file: string;
  axes: readonly Axis[];
};

/** Writes text as a CSS string. */
const quoted = (text: string): string =>
  `"${text.replace(/["\\\n]/g, (letter) => (letter === "\n" ? " " : `\\${letter}`))}"`;

/** Writes the rule that loads a font file on a website. */
export const fontFace = ({ family, file, axes }: FaceSource): string => {
  const format = FORMATS[file.split(".").pop()!.toLowerCase()];
  const weight = axes.find(({ tag }) => tag === "wght");
  return [
    "@font-face {",
    `  font-family: ${quoted(family)};`,
    `  src: url(${quoted(`/fonts/${encodeURIComponent(file)}`)})${format ? ` format("${format}")` : ""};`,
    ...(weight ? [`  font-weight: ${weight.min} ${weight.max};`] : []),
    "  font-display: swap;",
    "}",
  ].join("\n");
};

export type TextStyle = {
  /** Finished CSS font list. */
  font: string;
  size: number;
  lineHeight: number;
  spacing: number;
  /** Font weight for fonts of the device, unset for files that hold one weight. */
  weight?: number;
  axes: Readonly<Record<string, number>>;
};

/** Writes the axes of a variable font as a CSS value, except the weight, which has its own property. */
export const axisSettings = (axes: TextStyle["axes"]): string =>
  Object.entries(axes)
    .filter(([tag]) => tag !== "wght")
    .map(([tag, value]) => `"${tag}" ${value}`)
    .join(", ");

/** Writes the rule for headings or for body text. */
export const textRule = (selector: string, style: TextStyle): string => {
  const settings = axisSettings(style.axes);
  const weight = style.axes.wght ?? style.weight;
  return [
    `${selector} {`,
    `  font-family: ${style.font};`,
    `  font-size: ${style.size / 16}rem;`,
    ...(weight ? [`  font-weight: ${weight};`] : []),
    `  line-height: ${style.lineHeight};`,
    ...(style.spacing ? [`  letter-spacing: ${style.spacing}em;`] : []),
    ...(settings ? [`  font-variation-settings: ${settings};`] : []),
    "}",
  ].join("\n");
};

/** Writes a font file as the first choice, with a fallback behind it. */
export const familyList = (family: string): string =>
  `${quoted(family)}, sans-serif`;
