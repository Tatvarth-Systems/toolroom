import { parseCsv } from "@/tools/data/_table/csv";
import { parseLooseNumber } from "@/tools/data/_table/table";

import { readChainage } from "../chainage-calculator/logic";

/**
 * Criteria for buried steel: -850 mV against copper sulphate, or 100 mV of polarisation, as in
 * 49 CFR 192 Appendix D and AMPP SP0169, which PNGRB's T4S names. The same appendix gives the
 * difference between reference cells. Checked on 2026-12-30.
 */
export const LEAST_SHIFT = 100;

/** Reference cells, and what to add to a reading in mV to get it against copper sulphate. */
export const CELLS = [
  { value: "cse", label: "Copper sulphate (CSE)", shift: 0 },
  { value: "silver", label: "Silver chloride in sea water", shift: -50 },
  { value: "calomel", label: "Saturated calomel", shift: -70 },
] as const;

export const MOST_ROWS = 20_000;

export type Reading = {
  km: number;
  on?: number;
  off?: number;
  natural?: number;
};

type Key = keyof Reading;

const HEADERS: readonly [Key, RegExp][] = [
  [
    "km",
    /chainage|kilomet|stationing|milepost|\bkms?\b|\bkp\b|\bmp\b|\bmiles?\b/i,
  ],
  ["natural", /natural|native|static|depol/i],
  ["off", /\boff\b|instant|ir.?free|polari[sz]ed/i],
  ["on", /\bon\b/i],
];

/** Finds the columns of a survey by the words in a row of headings. */
const findColumns = (
  cells: readonly string[],
): Partial<Record<Key, number>> => {
  const found: Partial<Record<Key, number>> = {};
  cells.forEach((cell, index) => {
    const key = HEADERS.find(
      ([name, words]) => found[name] === undefined && words.test(cell),
    )?.[0];
    if (key) found[key] = index;
  });
  if (found.on === undefined && found.off === undefined) {
    const plain = cells.findIndex((cell) => /psp|potential/i.test(cell));
    if (plain >= 0) found.on = plain;
  }
  return found;
};

/** Reads a potential in V or mV and returns negative mV, or nothing for a blank or a word. */
export const readPotential = (cell = ""): number | undefined => {
  const value = parseLooseNumber(
    cell.replace(/[−–]/g, "-").replace(/\s*m?v$/i, ""),
  );
  if (!value) return undefined;
  return -Math.abs(Math.abs(value) < 10 ? value * 1000 : value);
};

export type Survey = {
  readings: Reading[];
  /** Lines that have no chainage or no potential. */
  skipped: number;
  isCut: boolean;
  problem?: string;
};

/** Reads a survey pasted from Excel: chainage, ON, OFF and natural potential, by headings or in this order. */
export const readSurvey = (text: string): Survey => {
  const rows = parseCsv(text).rows.filter((row) =>
    row.some((cell) => cell.trim()),
  );
  const heading = rows.slice(0, 20).findIndex((row) => {
    const { km, on, off } = findColumns(row);
    return km !== undefined && (on !== undefined || off !== undefined);
  });
  const columns: Partial<Record<Key, number>> =
    heading >= 0
      ? findColumns(rows[heading])
      : { km: 0, on: 1, off: 2, natural: 3 };
  const body = rows.slice(heading + 1);
  const readings: Reading[] = [];
  let skipped = 0;
  for (const row of body.slice(0, MOST_ROWS)) {
    const km = readChainage(row[columns.km!] ?? "")?.km;
    /** Reads the potential in one of the columns. */
    const potential = (key: Key) =>
      columns[key] === undefined ? undefined : readPotential(row[columns[key]]);
    const [on, off, natural] = [
      potential("on"),
      potential("off"),
      potential("natural"),
    ];
    if (km === undefined || (on === undefined && off === undefined))
      skipped += 1;
    else readings.push({ km, on, off, natural });
  }
  readings.sort((a, b) => a.km - b.km);
  return {
    readings,
    skipped,
    isCut: body.length > MOST_ROWS,
    ...(text.trim() &&
      !readings.length && {
        problem:
          "No readings found. Each line needs a chainage and an ON or OFF potential.",
      }),
  };
};

export type State = "good" | "shift" | "under" | "over" | "unknown";

export type Limits = {
  /** The least and the most negative OFF potential in mV against copper sulphate. */
  protect: number;
  over: number;
  /** Shift of the reference cell in mV. */
  cell: number;
};

export type Judged = Reading & { state: State };

/**
 * Judges one point, with potentials turned to copper sulphate. An ON reading alone can show that a point
 * fails, because the OFF potential is weaker still, but it can't show that a point is protected.
 */
export const judge = (
  { km, on, off, natural }: Reading,
  { protect, over, cell }: Limits,
): Judged => {
  /** Turns a reading to the copper sulphate scale. */
  const turn = (value?: number) => value !== undefined && value + cell;
  const point = {
    km,
    ...(on !== undefined && { on: turn(on) as number }),
    ...(off !== undefined && { off: turn(off) as number }),
    ...(natural !== undefined && { natural: turn(natural) as number }),
  };
  /** Picks the state by the first criterion that settles it. */
  const state = (): State => {
    if (point.off === undefined)
      return point.on! > protect ? "under" : "unknown";
    if (point.off < over) return "over";
    if (point.off <= protect) return "good";
    return point.natural !== undefined &&
      point.natural - point.off >= LEAST_SHIFT
      ? "shift"
      : "under";
  };
  return { ...point, state: state() };
};

export type Stretch = {
  state: "under" | "over";
  from: number;
  to: number;
  points: number;
  /** The potential that is furthest out. */
  worst: number;
};

/** Joins neighbouring points that fail in the same way into stretches of the line. */
export const findStretches = (points: readonly Judged[]): Stretch[] => {
  const stretches: Stretch[] = [];
  let open: Stretch | undefined;
  for (const { km, state, on, off } of points) {
    if (state !== "under" && state !== "over") {
      open = undefined;
      continue;
    }
    const value = (off ?? on)!;
    if (open?.state === state) {
      open.to = km;
      open.points += 1;
      open.worst =
        state === "under"
          ? Math.max(open.worst, value)
          : Math.min(open.worst, value);
    } else {
      open = { state, from: km, to: km, points: 1, worst: value };
      stretches.push(open);
    }
  }
  return stretches;
};

/** Counts the points by state, and those where OFF is more negative than ON, which points to a mix-up or stray current. */
export const countStates = (points: readonly Judged[]) => {
  const counts = { good: 0, shift: 0, under: 0, over: 0, unknown: 0, odd: 0 };
  for (const { state, on, off } of points) {
    counts[state] += 1;
    if (on !== undefined && off !== undefined && off < on) counts.odd += 1;
  }
  return counts;
};
