import { isSensitiveName, maskSecrets } from "../_kit/secrets";

export type EnvEntry = { name: string; value: string; line: number };
export type EnvFile = { entries: EnvEntry[]; notes: string[] };

/** One part of a file: a setting, or a line that is kept as it is. */
type Piece =
  | {
      type: "entry";
      entry: EnvEntry;
      quoted: boolean;
      exported: boolean;
      spaced: boolean;
    }
  | { type: "comment"; text: string }
  | { type: "blank" }
  | { type: "broken"; line: number };

const SETTING = /^[ \t]*(export[ \t]+)?([\w.-]+)([ \t]*)=([ \t]*)/;

/** Splits an env file into settings, comments and lines that make no sense. */
const readPieces = (source: string): Piece[] => {
  const text = source.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n");
  const pieces: Piece[] = [];
  let at = 0;
  let line = 1;
  while (at < text.length) {
    const found = text.indexOf("\n", at);
    let end = found < 0 ? text.length : found;
    const row = text.slice(at, end);
    const started = line;
    const setting = SETTING.exec(row);
    if (!row.trim()) pieces.push({ type: "blank" });
    else if (/^\s*#/.test(row))
      pieces.push({ type: "comment", text: row.trim() });
    else if (!setting) pieces.push({ type: "broken", line });
    else {
      const [all, exported, name, before, after] = setting;
      const start = at + all.length;
      const quote = /["'`]/.exec(text[start] ?? "")?.[0];
      let value = row
        .slice(all.length)
        .replace(/(?:^|\s)#.*$/, "")
        .trim();
      let quoted = false;
      if (quote) {
        // A quoted value may run over several lines.
        let close = start + 1;
        while (close < text.length && text[close] !== quote)
          close += text[close] === "\\" && quote === '"' ? 2 : 1;
        if (close < text.length) {
          quoted = true;
          value = text.slice(start + 1, close);
          if (quote === '"')
            value = value.replace(
              /\\([nrt"\\])/g,
              (_, char: string) =>
                ({ n: "\n", r: "\r", t: "\t" })[char] ?? char,
            );
          line += text.slice(at, close).split("\n").length - 1;
          const next = text.indexOf("\n", close);
          end = next < 0 ? text.length : next;
        }
      }
      pieces.push({
        type: "entry",
        entry: { name, value, line: started },
        quoted,
        exported: Boolean(exported),
        spaced: Boolean(before || (after && value)),
      });
    }
    at = end + 1;
    line += 1;
  }
  return pieces;
};

/** Writes a list of names or lines for a sentence. */
const list = (items: readonly (string | number)[]): string =>
  items.length > 6
    ? `${items.slice(0, 6).join(", ")} and ${items.length - 6} more`
    : items.join(", ");

/** Reads the settings of an env file; when a name comes twice, the last one counts. */
export const readEnv = (text: string): EnvFile => {
  const pieces = readPieces(text);
  const entries = new Map<string, EnvEntry>();
  const twice = new Set<string>();
  for (const piece of pieces) {
    if (piece.type !== "entry") continue;
    const { name } = piece.entry;
    if (entries.has(name)) twice.add(name);
    entries.set(name, piece.entry);
  }
  /** Names of the settings that pass a test. */
  const names = (test: (piece: Extract<Piece, { type: "entry" }>) => boolean) =>
    pieces.flatMap((piece) =>
      piece.type === "entry" && test(piece) ? [piece.entry.name] : [],
    );
  const broken = pieces.flatMap((piece) =>
    piece.type === "broken" ? [piece.line] : [],
  );
  const spaced = names((piece) => piece.spaced);
  const hash = names(
    (piece) => !piece.quoted && piece.entry.value.includes("#"),
  );
  return {
    entries: [...entries.values()],
    notes: [
      twice.size > 0 &&
        `Set more than once: ${list([...twice])}. The last value is used here, but some programs take the first.`,
      broken.length > 0 &&
        `Not a setting, so it was skipped: line ${list(broken)}.`,
      spaced.length > 0 &&
        `Spaces around the = sign: ${list(spaced)}. A shell and docker run don't accept that.`,
      hash.length > 0 &&
        `Has a # without quotes: ${list(hash)}. Some programs cut the value off there, so put it in quotes.`,
    ].filter((note) => note !== false),
  };
};

export type Status = "only-first" | "only-second" | "different" | "same";
export type Row = {
  name: string;
  status: Status;
  first?: string;
  second?: string;
};

const ORDER: readonly Status[] = [
  "only-first",
  "only-second",
  "different",
  "same",
];

/** Compares two files by name; differences come first. */
export const compareEnv = (first: EnvFile, second: EnvFile): Row[] => {
  const left = new Map(first.entries.map(({ name, value }) => [name, value]));
  const right = new Map(second.entries.map(({ name, value }) => [name, value]));
  return [...new Set([...left.keys(), ...right.keys()])]
    .map((name): Row => {
      const a = left.get(name);
      const b = right.get(name);
      const status =
        b === undefined
          ? "only-first"
          : a === undefined
            ? "only-second"
            : a === b
              ? "same"
              : "different";
      return { name, status, first: a, second: b };
    })
    .sort(
      (a, b) =>
        ORDER.indexOf(a.status) - ORDER.indexOf(b.status) ||
        a.name.localeCompare(b.name),
    );
};

/** Hides a value but still shows whether it is empty. */
export const maskValue = (value: string): string =>
  value ? "••••••••" : "(empty)";

/** Returns whether a value says nothing private: a switch, a small number or the name of an environment. */
const isHarmless = (name: string, value: string): boolean =>
  !isSensitiveName(name) &&
  /^(?:true|false|yes|no|on|off|\d{1,5}|development|production|staging|test|local|debug|info|warn|error)$/i.test(
    value,
  );

/** Writes a file that can be shared: the same names and comments, without the values. */
export const writeExample = (text: string, keepHarmless: boolean): string =>
  readPieces(text)
    .flatMap((piece) => {
      if (piece.type === "blank") return [""];
      if (piece.type === "broken") return [];
      if (piece.type === "comment") {
        const setting = /^#\s*(?:export\s+)?[\w.-]+\s*=/.exec(piece.text);
        // A setting that was switched off can still hold a password.
        return [setting ? setting[0] : maskSecrets(piece.text, "[removed]")];
      }
      const { name, value } = piece.entry;
      return [
        `${piece.exported ? "export " : ""}${name}=${keepHarmless && isHarmless(name, value) ? value : ""}`,
      ];
    })
    .join("\n")
    .trim();

/** Writes the settings that one file lacks, without their values. */
export const writeMissing = (rows: readonly Row[], status: Status): string =>
  rows
    .filter((row) => row.status === status)
    .map(({ name }) => `${name}=`)
    .join("\n");
