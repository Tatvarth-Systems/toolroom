import {
  readPosition,
  writeDdm,
  writeDecimal,
  writeDms,
  writeUtm,
  type Order,
} from "../_kit/coordinates";
import type { Position } from "../_kit/geodesy";
import type { Place } from "../_kit/places";

export type ReadLine = {
  line: number;
  text: string;
  position?: Position;
  form?: string;
  note?: string;
  error?: string;
};

/** Reads a list with one position on each line. */
export const readLines = (text: string, order: Order): ReadLine[] =>
  text.split(/\r?\n/).flatMap((content, index) => {
    const trimmed = content.trim();
    return trimmed
      ? [{ line: index + 1, text: trimmed, ...readPosition(trimmed, order) }]
      : [];
  });

/** Writes a position in all four forms. */
export const allForms = (position: Position) => ({
  decimal: writeDecimal(position),
  dms: writeDms(position),
  ddm: writeDdm(position),
  utm: writeUtm(position),
});

/** Lists results for a sheet, with the original text first. */
export const resultRows = (lines: readonly ReadLine[]): string[][] => [
  [
    "You entered",
    "Latitude",
    "Longitude",
    "Degrees, minutes, seconds",
    "Degrees, decimal minutes",
    "UTM",
    "Remark",
  ],
  ...lines.map(({ text, position, error, note }) => {
    if (!position) return [text, "", "", "", "", "", error ?? ""];
    const { decimal, dms, ddm, utm } = allForms(position);
    return [text, ...decimal.split(", "), dms, ddm, utm, note ?? ""];
  }),
];

/** Turns the positions that could be read into places for a map file. */
export const linePlaces = (lines: readonly ReadLine[]): Place[] =>
  lines.flatMap(({ line, text, position }) =>
    position
      ? [
          {
            name: `Point ${line}`,
            description: text,
            kind: "point" as const,
            parts: [[position]],
            data: {},
          },
        ]
      : [],
  );
