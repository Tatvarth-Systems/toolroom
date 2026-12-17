import { readNumber, roundTo } from "@/lib/money";

import type { DocumentDraft, DraftLine } from "./types";

/** Widest range of boxes read from one entry, so a typing slip can't freeze the page. */
const MAX_RANGE = 10_000;

/** Lists the boxes one entry names: "2" is one box, "4-6" is three, "1, 3" is two, and "Crate A" is one. */
const boxesIn = (text: string): string[] =>
  text
    .split(/[,&;]/)
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean)
    .flatMap((part) => {
      const range = /^(\d{1,6})\s*(?:-|–|to)\s*(\d{1,6})$/.exec(part);
      if (!range) return [/^\d+$/.test(part) ? String(Number(part)) : part];
      const first = Number(range[1]);
      const length = Number(range[2]) - first + 1;
      return length > 0 && length <= MAX_RANGE
        ? Array.from({ length }, (_, index) => String(first + index))
        : [part];
    });

/** Counts the different boxes a packing slip names; a box holding two items counts once. */
export const countBoxes = (lines: readonly DraftLine[]): number =>
  new Set(lines.flatMap((line) => boxesIn(line.box ?? ""))).size;

/** Adds up the boxes, quantities and weights on a packing slip. Quantity is undefined when the units differ. */
export const readPacking = (draft: DocumentDraft) => {
  const { lines } = draft;
  /** Adds up one column, skipping what can't be read. */
  const sum = (read: (line: DraftLine) => string): number =>
    roundTo(
      lines.reduce(
        (total, line) => total + (readNumber(read(line)).value ?? 0),
        0,
      ),
      3,
    );
  const units = new Set(lines.map((line) => line.unit.trim().toLowerCase()));
  return {
    boxes: countBoxes(lines),
    quantity: units.size === 1 ? sum((line) => line.quantity) : undefined,
    netWeight: sum((line) => line.weight ?? ""),
  };
};
