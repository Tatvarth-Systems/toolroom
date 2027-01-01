import {
  parseJson,
  type JsonError,
} from "@/tools/developer/json-formatter/logic";

const MARK = "exact-number:";

/** A JSON number that JavaScript would change, such as a 20-digit ID or 2450.00, kept as it was written. */
export class ExactNumber {
  constructor(readonly text: string) {}

  /** Shows the number as it was written. */
  toString = (): string => this.text;

  /** Marks the number, so that writeExact can put it into the JSON without quotes. */
  toJSON = (): string => `\u0000${MARK}${this.text}`;
}

/** Keeps a number's text when JavaScript would write it differently. */
export const exactNumber = (text: string): number | ExactNumber =>
  String(Number(text)) === text ? Number(text) : new ExactNumber(text);

/** Writes a value as JSON, with every exact number as it was written. */
export const writeExact = (value: unknown, space?: string | number): string => {
  const text = JSON.stringify(value, null, space);
  return text?.includes(MARK)
    ? text.replace(
        new RegExp(String.raw`"\\u0000${MARK}([-+.\deE]+)"`, "g"),
        "$1",
      )
    : text;
};

const PIECE = /[ \t\r\n]*("[^"\\]*(?:\\.[^"\\]*)*"|[-+.\w]+|[[\]{}:,])/y;

export type ExactJson =
  | { ok: true; value: unknown; repeated: string[] }
  | { ok: false; error: JsonError };

/** Parses JSON without losing digits, and lists keys that an object has twice: the last one counts, as in JSON.parse. */
export const parseExactJson = (text: string): ExactJson => {
  const checked = parseJson(text);
  if (!checked.ok) return checked;
  const source = text.replace(/^\uFEFF/, "");
  const repeated = new Set<string>();
  let at = 0;
  /** Returns the next string, number, word or bracket. */
  const next = (): string => {
    PIECE.lastIndex = at;
    const piece = PIECE.exec(source);
    if (!piece) throw new Error("This isn't valid JSON.");
    at = PIECE.lastIndex;
    return piece[1];
  };
  /** Reads the value that starts with a piece. */
  const read = (piece: string): unknown => {
    if (piece === "[") {
      const items: unknown[] = [];
      for (let part = next(); part !== "]"; part = next())
        if (part !== ",") items.push(read(part));
      return items;
    }
    if (piece === "{") {
      const entries = new Map<string, unknown>();
      for (let part = next(); part !== "}"; part = next()) {
        if (part === ",") continue;
        next();
        const key = JSON.parse(part) as string;
        if (entries.has(key)) repeated.add(key);
        entries.set(key, read(next()));
      }
      return Object.fromEntries(entries);
    }
    return /^[-\d]/.test(piece) ? exactNumber(piece) : JSON.parse(piece);
  };
  return { ok: true, value: read(next()), repeated: [...repeated] };
};

/** Says which keys an object has more than once, or nothing. */
export const repeatedNote = (repeated: readonly string[]): string[] =>
  repeated.length
    ? [
        `An object has the same key more than once, and only its last value is used: ${repeated
          .slice(0, 5)
          .map((key) => `“${key}”`)
          .join(", ")}${repeated.length > 5 ? " and more" : ""}.`,
      ]
    : [];
