import { readEscapes } from "../_kit/escapes";
import { isBlank, mapLines, splitLines } from "../_kit/lines";

export type Numbering = "none" | "dot" | "paren" | "brackets" | "hash";

export type AffixOptions = {
  mode: "add" | "remove";
  /** Text before each line; \t and \n are read as a tab and a line break. */
  prefix: string;
  suffix: string;
  numbering: Numbering;
  start: number;
  /** Pad numbers with zeros to the same width: 01, 02 … 10. */
  pad: boolean;
  /** Leave blank lines as they are, without prefix, suffix or number. */
  skipBlank: boolean;
  /** In remove mode, also take off bullets and list numbers such as "•", "-", "1." and "(2)". */
  stripMarkers: boolean;
};

export const DEFAULT_AFFIX_OPTIONS: AffixOptions = {
  mode: "add",
  prefix: "",
  suffix: "",
  numbering: "none",
  start: 1,
  pad: false,
  skipBlank: true,
  stripMarkers: true,
};

const NUMBER_FORMATS: Record<
  Exclude<Numbering, "none">,
  (number: string) => string
> = {
  dot: (n) => `${n}. `,
  paren: (n) => `${n}) `,
  brackets: (n) => `(${n}) `,
  hash: (n) => `#${n} `,
};

/** A bullet or list number at the start of a line, after any indent. */
const LIST_MARKER =
  /^([ \t]*)(?:[-*+•·▪◦‣–—]|\(?\d{1,4}[.)]|\d{1,4}:|#\d{1,4}[.:)]?|\(?[a-z][.)]|[A-Z]\))[ \t]+/;

/** Adds a prefix, suffix or number to every line, or takes them off, and counts the lines changed. */
export const changeLines = (
  text: string,
  options: AffixOptions,
): { text: string; changed: number } => {
  const prefix = readEscapes(options.prefix);
  const suffix = readEscapes(options.suffix);
  let changed = 0;

  if (options.mode === "remove") {
    const result = mapLines(text, (line) => {
      let next = line;
      if (options.stripMarkers) next = next.replace(LIST_MARKER, "$1");
      if (prefix && next.startsWith(prefix)) next = next.slice(prefix.length);
      if (suffix && next.endsWith(suffix)) next = next.slice(0, -suffix.length);
      if (next !== line) changed++;
      return next;
    });
    return { text: result, changed };
  }

  const lines = splitLines(text);
  const counted = lines.filter(
    (line) => !(options.skipBlank && isBlank(line)),
  ).length;
  const width = options.pad
    ? String(options.start + Math.max(counted - 1, 0)).length
    : 0;
  let number = options.start;
  const result = mapLines(text, (line, index) => {
    // A final line break closes the last line; it doesn't start an empty one to number.
    if (index >= lines.length) return line;
    if (options.skipBlank && isBlank(line)) return line;
    const label =
      options.numbering === "none"
        ? ""
        : NUMBER_FORMATS[options.numbering](
            String(number++).padStart(width, "0"),
          );
    const next = label + prefix + line + suffix;
    if (next !== line) changed++;
    return next;
  });
  return { text: result, changed };
};
