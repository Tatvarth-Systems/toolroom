import { createTwoFilesPatch, diffArrays, FILE_HEADERS_ONLY } from "diff";

export type DiffOptions = { ignoreCase: boolean; ignoreSpaces: boolean };

/** A piece of a line; `changed` pieces are highlighted. */
export type Piece = { text: string; changed: boolean };
export type Side = { number: number; pieces: Piece[] };
export type Row = {
  type: "same" | "changed" | "removed" | "added";
  left?: Side;
  right?: Side;
};

export type Comparison = {
  rows: Row[];
  added: number;
  removed: number;
  /** Differences that rows can't show, such as line endings. */
  notes: string[];
};

/** Rows to show, or a count of equal rows that are folded away. */
export type Section =
  | { type: "rows"; start: number; rows: Row[] }
  | { type: "fold"; start: number; count: number };

/** Gives up after this many milliseconds, so two unrelated files can't freeze the page. */
const TIME_LIMIT = 3000;
/** Numbers such as 2,000.50 count as one word. */
const WORDS =
  /\p{N}+(?:[.,]\p{N}+)+|[\p{L}\p{M}\p{N}_]+|\s+|[^\p{L}\p{M}\p{N}_\s]/gu;

/** Returns the form of a text in which ignored differences are gone. */
const normalise = (text: string, options: DiffOptions): string => {
  const spaced = options.ignoreSpaces ? text.replace(/\s+/g, " ").trim() : text;
  return options.ignoreCase ? spaced.toLowerCase() : spaced;
};

/** Splits text into lines without their endings; a final line break doesn't start another line. */
const toLines = (text: string): string[] => {
  const lines = text.split(/\r\n|\r|\n/);
  if (lines.at(-1) === "") lines.pop();
  return lines;
};

/** Marks a whole line as one piece. */
const whole = (text: string, changed: boolean): Piece[] => [{ text, changed }];

/** Finds the words that differ between two versions of a line. */
export const compareLine = (
  left: string,
  right: string,
  options: DiffOptions,
): [Piece[], Piece[]] => {
  const tokens = [left, right].map((line) => line.match(WORDS) ?? []);
  const keys = tokens.map((list) =>
    list.map((token) =>
      options.ignoreSpaces && /^\s/.test(token)
        ? " "
        : options.ignoreCase
          ? token.toLowerCase()
          : token,
    ),
  );
  const changes = diffArrays(keys[0], keys[1], { timeout: 200 });
  const same = (changes ?? [])
    .filter((change) => !change.added && !change.removed)
    .flatMap((change) => change.value)
    .join("")
    .replace(/\s/g, "").length;
  const longest = Math.max(left.length, right.length);
  // Lines with little in common are clearer without a patchwork of colours.
  if (!changes || same < longest / 4)
    return [whole(left, true), whole(right, true)];
  const pieces: [Piece[], Piece[]] = [[], []];
  const at = [0, 0];
  /** Takes the next tokens of one side, joining them to a neighbour of the same kind. */
  const take = (side: 0 | 1, count: number, changed: boolean) => {
    const text = tokens[side].slice(at[side], at[side] + count).join("");
    at[side] += count;
    const last = pieces[side].at(-1);
    if (last?.changed === changed) last.text += text;
    else if (text) pieces[side].push({ text, changed });
  };
  for (const { added, removed, count } of changes) {
    if (!added) take(0, count, removed);
    if (!removed) take(1, count, added);
  }
  return pieces;
};

/** Compares two texts line by line, and the words inside changed lines. Gives undefined when it takes too long. */
export const compareTexts = (
  left: string,
  right: string,
  options: DiffOptions,
): Comparison | undefined => {
  const [before, after] = [toLines(left), toLines(right)];
  const changes = diffArrays(
    before.map((line) => normalise(line, options)),
    after.map((line) => normalise(line, options)),
    { timeout: TIME_LIMIT },
  );
  if (!changes) return undefined;

  const rows: Row[] = [];
  let [l, r, added, removed] = [0, 0, 0, 0];
  /** Lines taken out just before, waiting for the lines that replaced them. */
  let waiting = 0;
  /** Writes waiting lines next to the ones that replaced them, and the rest alone. */
  const pair = (incoming: number) => {
    const both = Math.min(waiting, incoming);
    for (let i = 0; i < Math.max(waiting, incoming); i++) {
      if (i < both) {
        const [a, b] = compareLine(before[l], after[r], options);
        rows.push({
          type: "changed",
          left: { number: ++l, pieces: a },
          right: { number: ++r, pieces: b },
        });
      } else if (i < waiting)
        rows.push({
          type: "removed",
          left: { number: l + 1, pieces: whole(before[l++], false) },
        });
      else
        rows.push({
          type: "added",
          right: { number: r + 1, pieces: whole(after[r++], false) },
        });
    }
    waiting = 0;
  };
  for (const change of changes) {
    if (change.removed) {
      removed += change.count;
      waiting = change.count;
    } else if (change.added) {
      added += change.count;
      pair(change.count);
    } else {
      pair(0);
      for (let i = 0; i < change.count; i++)
        rows.push({
          type: "same",
          left: { number: l + 1, pieces: whole(before[l++], false) },
          right: { number: r + 1, pieces: whole(after[r++], false) },
        });
    }
  }
  pair(0);

  const notes: string[] = [];
  const windows = [left, right].map((text) => text.includes("\r\n"));
  if (windows[0] !== windows[1])
    notes.push(
      `The ${windows[0] ? "original" : "changed"} text has Windows line endings (CRLF) and the other doesn't.`,
    );
  else if (
    left !== right &&
    left.replace(/\r\n?/g, "\n") === right.replace(/\r\n?/g, "\n")
  )
    notes.push("Some lines end differently: with CRLF, LF or CR.");
  if (left && right && /[\r\n]$/.test(left) !== /[\r\n]$/.test(right))
    notes.push(
      `Only the ${/[\r\n]$/.test(left) ? "original" : "changed"} text ends with a line break.`,
    );
  return { rows, added, removed, notes };
};

/** Folds away equal rows that are more than `context` rows from a change. */
export const foldRows = (rows: readonly Row[], context: number): Section[] => {
  const near = new Uint8Array(rows.length);
  rows.forEach((row, index) => {
    if (row.type !== "same")
      near.fill(1, Math.max(0, index - context), index + context + 1);
  });
  const sections: Section[] = [];
  for (let start = 0; start < rows.length;) {
    let end = start + 1;
    while (end < rows.length && near[end] === near[start]) end += 1;
    // Folding one or two rows would save no space.
    if (near[start] || end - start < 3)
      sections.push({ type: "rows", start, rows: rows.slice(start, end) });
    else sections.push({ type: "fold", start, count: end - start });
    start = end;
  }
  return sections;
};

/** Writes the changes as a unified patch for one file, with the a/ and b/ prefixes git expects. */
export const writePatch = (
  left: string,
  right: string,
  name: string,
): string | undefined =>
  createTwoFilesPatch(
    `a/${name}`,
    `b/${name}`,
    left,
    right,
    undefined,
    undefined,
    { headerOptions: FILE_HEADERS_ONLY, timeout: TIME_LIMIT },
  );
