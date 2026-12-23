import { safeName, stem } from "../_kit/file-name";
import {
  joinPieces,
  makeLines,
  splitPiece,
  splitWide,
  type Line,
  type PageText,
  type Piece,
} from "../_kit/page-text";
import type { View } from "../_kit/placement";

/** Makes two texts comparable that only differ in spaces, capitals or the form of a letter. */
export const plain = (text: string): string =>
  text.normalize("NFKC").replace(/\s+/g, " ").trim().toLowerCase();

/** The lines of a page, each cut into parts where there are wide gaps. */
export type Rows = { line: Line; parts: Part[] }[];
type Part = { text: string; left: number; right: number };

/** Reads the lines of a page once, so that many labels can be looked up quickly. */
export const readRows = ({ layers }: PageText): Rows =>
  layers.flatMap(({ pieces }) =>
    makeLines(pieces).map((line) => ({
      line,
      parts: splitWide(line).map((group) => ({
        text: joinPieces(group).replace(/\s+/g, " ").trim(),
        left: Math.min(...group.map(({ left }) => left)),
        right: Math.max(...group.map(({ right }) => right)),
      })),
    })),
  );

/** Takes off what stands between a label and its value, and what belongs to the next label. */
const cleanValue = (text: string): string =>
  text
    .replace(/^[\s:#.=–—-]+/, "")
    .split(/\s+(?=[\p{L}.]{2,25}\s?:(?:\s|$))/u)[0]
    .trim();

/** Finds a label as whole words in a text and gives the place after it. */
const findLabel = (text: string, label: string): number | undefined => {
  const lower = text.toLowerCase();
  for (let at = lower.indexOf(label); at >= 0;) {
    const end = at + label.length;
    const isWord =
      !(
        /[\p{L}\p{N}]/u.test(label[0]) &&
        /[\p{L}\p{N}]$/u.test(lower.slice(0, at))
      ) &&
      !(
        /[\p{L}\p{N}]$/u.test(label) && /^[\p{L}\p{N}]/u.test(lower.slice(end))
      );
    if (isWord) return end;
    at = lower.indexOf(label, at + 1);
  }
  return undefined;
};

/** Finds the value of a label: behind it, in the next column, or below it as in a table. */
export const valueAfter = (rows: Rows, wanted: string): string | undefined => {
  const label = wanted.replace(/\s+/g, " ").trim().toLowerCase();
  if (!label) return undefined;
  for (const [index, { line, parts }] of rows.entries())
    for (const [at, part] of parts.entries()) {
      const end = findLabel(part.text, label);
      if (end === undefined) continue;
      const behind = cleanValue(part.text.slice(end));
      if (behind) return behind;
      const beside = parts[at + 1];
      const below = rows[index + 1];
      const under =
        below &&
        below.line.baseline - line.baseline < line.size * 3 &&
        below.parts.find(
          ({ left, right }) => left < part.right && right > part.left,
        );
      const isHead = !part.text.trim().endsWith(":") && under;
      const value = isHead ? under : (beside ?? under);
      const text = value && cleanValue(value.text);
      if (text) return text;
    }
  return undefined;
};

/** Whether a page has a text, however it is spaced or capitalized. */
export const hasText = (rows: Rows, wanted: string): boolean => {
  const text = plain(wanted);
  if (!text) return false;
  const all = plain(
    rows.map(({ parts }) => parts.map((part) => part.text).join(" ")).join(" "),
  );
  // "Page 1" isn't meant to find page 10.
  return all
    .split(text)
    .slice(1)
    .some((rest) => !/\d$/.test(text) || !/^\d/.test(rest));
};

/** Reads the words whose middle lies in an area of the page. */
export const textInside = (
  { layers, width, height }: PageText,
  { left, top, right, bottom }: View,
): string => {
  const texts = layers.map(({ angle, pieces }) => {
    const radians = (angle * Math.PI) / 180;
    const [cos, sin] = [Math.cos(radians), Math.sin(radians)];
    /** Whether the middle of a word is in the area. */
    const isInside = (piece: Piece) => {
      const x = (piece.left + piece.right) / 2;
      const y = piece.baseline - piece.size * 0.3;
      const across = (x * cos - y * sin) / width;
      const down = (x * sin + y * cos) / height;
      return across > left && across < right && down > top && down < bottom;
    };
    const words = pieces
      .flatMap((piece) => splitPiece(piece, /\S+/g))
      .filter(isInside);
    return makeLines(words)
      .map((line) => joinPieces(line.pieces))
      .join(" ");
  });
  return texts.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
};

/** Labels that may tell documents apart: they are on many pages and their values change. */
export const suggestLabels = (pages: readonly Rows[]): string[] => {
  const found = new Map<string, { label: string; values: string[] }>();
  for (const rows of pages) {
    const seen = new Set<string>();
    for (const { parts } of rows)
      for (const { text } of parts) {
        const label = /^([\p{L}][\p{L}\p{N} ./&'-]{1,30}?)\s?:/u.exec(
          text,
        )?.[1];
        const key = label && plain(label);
        if (!key || seen.has(key)) continue;
        seen.add(key);
        const value = valueAfter(rows, `${label}:`);
        if (!value || value.length > 60) continue;
        const entry = found.get(key) ?? { label, values: [] };
        entry.values.push(plain(value));
        found.set(key, entry);
      }
  }
  return (
    [...found.values()]
      .map(({ label, values }) => ({
        label,
        count: values.length,
        kinds: new Set(values).size,
      }))
      .filter(({ count, kinds }) => kinds > 1 && count >= pages.length * 0.3)
      // Numbers tell people and papers apart better than names or dates do.
      .map((entry) => ({
        ...entry,
        score:
          entry.kinds *
          (/\b(?:no|number|id|code)\b\.?/i.test(entry.label) ? 3 : 1),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(({ label }) => label)
  );
};

/** Some pages that become one file, and the text they were found by. */
export type Group = { value?: string; pages: number[] };

/** Puts pages together. A page without a text of its own goes with the page before. */
export const groupPages = (
  values: readonly (string | undefined)[],
  { gather, starts = false }: { gather: boolean; starts?: boolean },
): Group[] => {
  const groups: (Group & { key?: string })[] = [];
  values.forEach((value, page) => {
    const last = groups.at(-1);
    const key = value === undefined ? undefined : plain(value);
    if (last && (key === undefined || (!starts && key === last.key))) {
      last.pages.push(page);
      return;
    }
    const same =
      gather && key !== undefined && groups.find((group) => group.key === key);
    if (same) {
      // The group moves to the end, since pages without a text follow it from here on.
      groups.push(...groups.splice(groups.indexOf(same), 1));
      same.pages.push(page);
    } else groups.push({ key, value, pages: [page] });
  });
  return groups
    .sort((a, b) => a.pages[0] - b.pages[0])
    .map(({ value, pages }) => ({ value, pages }));
};

/** Makes a file name out of a pattern with {text}, {number} and {file}. */
export const nameFile = (
  pattern: string,
  {
    value,
    number,
    count,
    original,
  }: {
    value?: string;
    number: number;
    count: number;
    original: string;
  },
): string => {
  const digits = String(number).padStart(String(count).length, "0");
  const parts: Record<string, string> = {
    text: value ?? `${stem(original)} ${digits}`,
    number: digits,
    file: stem(original),
  };
  const name = safeName(
    pattern.replace(/\{(text|number|file)\}/gi, (_, key: string) =>
      // A slash in a value, as in 2026/014, still has to keep both halves apart.
      parts[key.toLowerCase()].replace(/[/\\]/g, "-"),
    ),
  );
  return `${name || `${stem(original)} ${digits}`}.pdf`;
};
