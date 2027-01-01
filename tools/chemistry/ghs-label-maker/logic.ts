import {
  INK,
  lineAt,
  textAt,
  wrapText,
  type Measure,
} from "@/tools/office/_kit/draw";
import { short } from "@/tools/office/_kit/sheet";

import type { LabelStock } from "../_kit/label-sheet";
import { ADVICE, HAZARDS, type Hazard, type SignalWord } from "./hazards";
import { SYMBOLS, type SymbolNumber } from "./symbols";

/** Finds codes such as H225, H360FD or P303+P361+P353 in pasted text. */
const readCodes = (text: string, letter: "H" | "P"): string[] =>
  text.match(
    new RegExp(
      `(?<![A-Z])${letter}\\d{3}[A-Za-z]{0,2}(?![A-Za-z0-9])(?:\\s*\\+\\s*${letter}\\d{3}[A-Za-z]{0,2}(?![A-Za-z0-9]))*`,
      "g",
    ),
  ) ?? [];

/** A code with the entries that share it, more than one if the category matters. */
export type FoundHazard = { code: string; options: readonly Hazard[] };

/** Reads the H-codes of a safety data sheet. Joined codes such as H302+H312 are taken apart. */
export const readHazards = (
  text: string,
): { found: FoundHazard[]; unknown: string[] } => {
  const codes = [
    ...new Set(
      readCodes(text, "H").flatMap((code) =>
        code.split("+").map((part) => part.trim()),
      ),
    ),
  ];
  const all = codes.map((code) => ({
    code,
    options: HAZARDS.filter((hazard) => hazard.code === code),
  }));
  return {
    found: all.filter(({ options }) => options.length > 0),
    unknown: [
      ...all.filter(({ options }) => !options.length).map(({ code }) => code),
      ...new Set(text.match(/\bEUH\d{3}[A-Z]?\b/g) ?? []),
    ],
  };
};

/** Joins entries of one code that would look the same on a label. */
export const variantsOf = ({ options }: FoundHazard): Hazard[] =>
  options.filter(
    (one, index) =>
      options.findIndex(
        (other) =>
          other.signal === one.signal &&
          other.text === one.text &&
          other.pictograms.join() === one.pictograms.join(),
      ) === index,
  );

/** Picks the signal word; "Danger" pushes "Warning" out. */
export const signalOf = (hazards: readonly Hazard[]): SignalWord | undefined =>
  hazards.some(({ signal }) => signal === "Danger")
    ? "Danger"
    : hazards.find(({ signal }) => signal)?.signal;

/** Acute toxicity that is harmful, not fatal or toxic; the only case in which the skull replaces the mark in the US. */
const HARMFUL = /^H3[013]2$/;
const SKIN_OR_EYE = /^H3(15|19|20)$/;

/**
 * Picks the red diamonds, each once. The exclamation mark gives way as the UN (1.4.10.5.3.1) and the EU
 * (CLP, article 26) say: to the skull always, to corrosion for skin and eye irritation, and to the health
 * hazard sign for skin allergy and irritation if that sign is there because of allergy by breathing.
 */
export const pictogramsOf = (hazards: readonly Hazard[]): SymbolNumber[] => {
  const all = new Set(hazards.flatMap(({ pictograms }) => pictograms));
  const allergy = hazards.some(({ code }) => code === "H334");
  /** Tells whether a hazard still needs its exclamation mark. */
  const needsMark = ({ code, pictograms }: Hazard) =>
    pictograms.includes(7) &&
    !all.has(6) &&
    !(SKIN_OR_EYE.test(code) && (all.has(5) || allergy)) &&
    !(code === "H317" && allergy);
  if (!hazards.some(needsMark)) all.delete(7);
  return [...all].sort((one, other) => one - other);
};

/**
 * Tells whether a US label needs the exclamation mark beside the skull. There the skull only replaces it for
 * acute toxicity (29 CFR 1910.1200, C.2.1), so an irritant keeps both.
 */
export const needsMarkInUs = (hazards: readonly Hazard[]): boolean => {
  const rest = hazards.filter(({ code }) => !HARMFUL.test(code));
  const isSkull = rest.some(({ pictograms }) => pictograms.includes(6));
  return (
    isSkull &&
    pictogramsOf(
      rest.filter(({ pictograms }) => !pictograms.includes(6)),
    ).includes(7)
  );
};

/** Statements to offer first, the most urgent ones ahead. */
const FIRST = [
  "P203",
  "P210",
  "P260",
  "P280",
  "P301+P330+P331",
  "P303+P361+P353",
  "P302+P361+P354",
  "P305+P354+P338",
  "P301+P316",
  "P304+P340",
  "P305+P351+P338",
  "P302+P352",
  "P223",
  "P220",
  "P273",
  "P261",
  "P403+P233",
  "P405",
];
/** The EU asks for no more than six unless the hazards need more. */
export const USUAL_COUNT = 6;

/** Suggests precautionary statements that belong to the hazards. */
export const suggestAdvice = (hazards: readonly Hazard[]): string[] => {
  const all = new Set(hazards.flatMap(({ advice }) => advice.split(" ")));
  all.delete("");
  const sorted = [
    ...FIRST.filter((code) => all.has(code)),
    ...[...all].filter((code) => !FIRST.includes(code)),
  ];
  // Never both the soft and the strict version of one piece of advice.
  const chosen = sorted.filter((code) => !(code === "P261" && all.has("P260")));
  return chosen.slice(0, USUAL_COUNT);
};

/** Writes a statement as it goes on a label: without words for special cases and open ends. */
export const labelText = (text: string): string =>
  text
    .replace(/\s*\[[^\]]*\]/g, "")
    .replace(/\/\.\.\.(?!\s*(?:°F|lbs))/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/([^.])$/, "$1.");

export type AdviceLine = { text: string; code?: string; hasGap: boolean };

/** Reads precautionary statements, one or more codes on a line; words after a code replace its text. */
export const readAdvice = (
  text: string,
): { lines: AdviceLine[]; unknown: string[] } => {
  const lines: AdviceLine[] = [];
  const unknown: string[] = [];
  for (const row of text.split("\n")) {
    const codes = readCodes(row, "P").map((code) => code.replace(/\s/g, ""));
    const own = row
      .replace(/P\d{3}(?:\s*\+\s*P\d{3})*/g, " ")
      .replace(/^[\s,;:.–-]+|[\s,;]+$/g, "")
      .trim();
    if (/\p{L}{2}/u.test(own)) {
      lines.push({ text: own, code: codes[0], hasGap: own.includes("...") });
      continue;
    }
    for (const code of codes) {
      const parts = ADVICE[code] ? [code] : code.split("+");
      const known = parts.filter((part) => ADVICE[part]);
      if (known.length < parts.length) {
        unknown.push(code);
        continue;
      }
      const written = known.map((part) => labelText(ADVICE[part])).join(" ");
      lines.push({ text: written, code, hasGap: written.includes("...") });
    }
  }
  return {
    lines: lines.filter(
      (line, index) =>
        lines.findIndex((other) => other.text === line.text) === index,
    ),
    unknown: [...new Set(unknown)],
  };
};

export type Label = {
  product: string;
  /** CAS number, contents or other identifiers. */
  identifier: string;
  hazards: readonly string[];
  advice: readonly string[];
  signal?: SignalWord;
  pictograms: readonly SymbolNumber[];
  supplier: string;
  quantity: string;
  batch: string;
};

export type DrawnLabel = {
  svg: string;
  fits: boolean;
  /** Length of a side of a red diamond in millimetres. */
  side: number;
  /** Size of the small print in millimetres. */
  size: number;
};

/** Smallest side of a diamond: one square centimetre. */
export const LEAST_SIDE = 10;
const LEAST_SIZE = 1.5;
const LEADING = 1.22;
const RED = "#c00000";

/** Draws a label with one choice of sizes and tells how high it gets. */
const layOut = (
  label: Label,
  { width, height }: Pick<LabelStock, "width" | "height">,
  side: number,
  size: number,
  columns: number,
  measure: Measure,
) => {
  const pad = Math.max(2, Math.min(5, width * 0.035));
  const inner = width - 2 * pad;
  const parts: string[] = [];
  let y = pad;
  /** Writes wrapped text from the current height on. */
  const write = (
    text: string,
    x: number,
    room: number,
    letter: number,
    style: { bold?: boolean; color?: string } = {},
  ) => {
    for (const line of wrapText(text, room, letter, 99, measure, style.bold)) {
      y += letter * LEADING;
      parts.push(
        textAt(line, short(x), short(y - letter * 0.3), {
          size: short(letter),
          ...style,
        }),
      );
    }
  };
  write(label.product, pad, inner, size * 1.9, { bold: true });
  if (label.identifier) write(label.identifier, pad, inner, size);
  y += size * 0.4;
  parts.push(lineAt(pad, short(y), width - pad, short(y), INK));
  y += size * 0.5;

  // A diamond stands on its corner, so its box is wider than its side.
  const box = side * Math.SQRT2;
  const used = Math.min(columns, label.pictograms.length);
  const start = y;
  label.pictograms.forEach((number, index) => {
    const { size: extent, markup } = SYMBOLS[number];
    parts.push(
      `<svg x="${short(pad + (index % used) * box)}" y="${short(start + Math.floor(index / used) * box)}" width="${short(box)}" height="${short(box)}" viewBox="0 0 ${extent} ${extent}">${markup}</svg>`,
    );
  });
  const signs = used ? Math.ceil(label.pictograms.length / used) * box : 0;
  const x = used ? pad + used * box + size : pad;
  const room = width - pad - x;
  if (room < size * 9) return undefined;
  if (label.signal)
    write(label.signal.toUpperCase(), x, room, size * 1.8, {
      bold: true,
      color: RED,
    });
  for (const text of label.hazards)
    write(text, x, room, size * 1.05, { bold: true });
  y = Math.max(y, start + signs) + size * 0.4;
  if (label.advice.length) write(label.advice.join(" "), pad, inner, size);
  const foot = [
    label.quantity && `Contents: ${label.quantity}`,
    label.batch && `Batch: ${label.batch}`,
  ].filter(Boolean);
  if (label.supplier || foot.length) {
    y += size * 0.4;
    parts.push(lineAt(pad, short(y), width - pad, short(y), INK));
    y += size * 0.3;
    if (label.supplier) write(label.supplier, pad, inner, size);
    if (foot.length) write(foot.join("   "), pad, inner, size, { bold: true });
  }
  return { svg: parts.join(""), isRoomy: y <= height - pad + 0.01 };
};

/** Side that the EU aims for, in whole mm: a fifteenth of the label for each diamond, up to a practical size. */
export const usualSide = ({
  width,
  height,
}: Pick<LabelStock, "width" | "height">): number =>
  Math.min(
    46,
    Math.max(LEAST_SIDE, Math.round(Math.sqrt((width * height) / 15))),
  );

/** Draws a label, with letters and signs as large as the space allows. */
export const drawLabel = (
  label: Label,
  stock: Pick<LabelStock, "width" | "height">,
  measure: Measure,
): DrawnLabel => {
  const usual = usualSide(stock);
  const most = Math.min(6, stock.height / 16);
  const tries = [
    // First the full signs with letters that read well, then smaller signs, then smaller letters.
    { sides: [usual, usual * 0.85, usual * 0.7, LEAST_SIDE], least: 2 },
    { sides: [LEAST_SIDE], least: LEAST_SIZE },
  ];
  for (const { sides, least } of tries)
    for (const side of sides.filter((one) => one >= LEAST_SIDE - 0.001))
      for (let size = Math.max(most, least); size >= least - 0.001; size -= 0.1)
        for (const columns of [2, 1, 3]) {
          const drawn = layOut(label, stock, side, size, columns, measure);
          if (drawn?.isRoomy) return { svg: drawn.svg, fits: true, side, size };
        }
  const drawn =
    layOut(label, stock, LEAST_SIDE, LEAST_SIZE, 1, measure) ??
    layOut({ ...label, pictograms: [] }, stock, 0, LEAST_SIZE, 1, measure);
  return {
    svg: drawn?.svg ?? "",
    fits: false,
    side: LEAST_SIDE,
    size: LEAST_SIZE,
  };
};
